import express from 'express';
import prisma from "@repo/db";
import { authenticateToken } from '../../middleware/index.js';
import crypto from 'crypto';

const contestRouter = express.Router();

function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, "")   
        .replace(/\s+/g, " ")    
        .trim();
}

contestRouter.get('/', authenticateToken, (req, res) => {
    res.send('Welcome to the Contest API');
});

contestRouter.post('/create', authenticateToken, async (req, res) => {
    const {code, problemCount, duration} = req.body ?? {};
    if(!code){
        return res.status(400).json({message: 'Contest code is required'});
    }
    try {
        const existingContest = await prisma.contest.findUnique({
            where: { code }
        });
        
        if (existingContest) {
            return res.status(400).json({ message: 'Contest code already exists' });
        }   
        
        const newContest = await prisma.$transaction(async (prisma) => {
            const newContest = await prisma.contest.create({
                data: { code, ownerId: req.user.userId, startedAt: new Date(), duration: 60, problemCount: problemCount }
            });

            const newParticipant = await prisma.participant.create({
                data: {
                    userId: req.user.userId,
                    contestId: newContest.id
                }
            });
            return newContest;
        });

        res.status(201).json(newContest);
    } catch (error) {
        console.error('Error creating contest:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

contestRouter.post('/:code/uploadProblem', authenticateToken, async (req, res) => {
    const { code } = req.params;
    const { problemData } = req.body ?? {};
    const { userId } = req.user;

    if (!code || !problemData) {
        return res.status(400).json({ message: 'Contest code and problem data are required' });
    }

    try {
        const contest = await prisma.contest.findUnique({
            where: { code },
            include: { problems: true }
        });

        if (!contest) {
            return res.status(404).json({ message: 'Contest not found' });
        }

        if(contest.ownerId !== userId) {
            return res.status(403).json({ message: 'Only the contest owner can upload problems' });
        }

        const newContestProblem = await prisma.$transaction(async (prisma) => {
            const newProblem = await prisma.problem.create({
                data: {
                    title: normalize(problemData.title),
                    statement: normalize(problemData.description),
                    difficulty: problemData.difficulty,
                    topic: problemData.topic,
                    timeLimit: problemData.timeLimit,
                    memoryLimit: problemData.memoryLimit,

                    TestCases: {
                        create: problemData.testCases.map(tc => ({
                            input: tc.input,
                            output: tc.output,
                            hidden: tc.hidden
                        }))
                    }
                }
            });

            const newContestProblem = await prisma.contestProblem.create({
                data: {
                    contestId: contest.id,
                    problemId: newProblem.id,
                    order: contest.problems.length + 1
                }
            });

            return newContestProblem;
        });

        res.status(201).json(newContestProblem);
    } catch (error) {
        console.error('Error uploading problem:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

contestRouter.get('/:code', authenticateToken, async (req, res) => {
    const { code } = req.params;

    try {
        const contest = await prisma.contest.findUnique({
            where: { code },
            include: {
                problems: {
                    include: {
                        problem: {
                            include: {
                                TestCases: true
                            }
                        }
                    }
                },
                participants: {
                    include: {
                        user: true
                    }
                }
            }
        });

        if (!contest) {
            return res.status(404).json({ message: 'Contest not found' });
        }

        res.json(contest);
    } catch (error) {
        console.error('Error fetching contest:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

contestRouter.get('/:code/standings', authenticateToken, async (req, res) => {
    const { code } = req.params;

    try {
        const contest = await prisma.contest.findUnique({
            where: { code },
            include: {
                participants: { include: { user: true } },
                problems: { include: { problem: true } }
            }
        });

        if (!contest) {
            return res.status(404).json({ message: 'Contest not found' });
        }

        const submissions = await prisma.submission.findMany({
            where: { contestId: contest.id },
            orderBy: { submittedAt: 'asc' }
        });

        const problemIds = contest.problems.map((cp) => cp.problemId);

        const standings = contest.participants
            .map((participant) => {
                const userSubmissions = submissions.filter((s) => s.userId === participant.userId);
                const problems = {};
                let solvedCount = 0;

                for (const problemId of problemIds) {
                    const attempts = userSubmissions.filter((s) => s.problemId === problemId);
                    if (attempts.length === 0) {
                        problems[problemId] = null;
                        continue;
                    }

                    const accepted = attempts.find((s) => s.verdict === 'Accepted');
                    if (accepted) {
                        problems[problemId] = 'Accepted';
                        solvedCount += 1;
                    } else {
                        problems[problemId] = attempts[attempts.length - 1].verdict;
                    }
                }

                return {
                    userId: participant.userId,
                    username: participant.user.username,
                    solvedCount,
                    problems
                };
            })
            .sort((a, b) => b.solvedCount - a.solvedCount);

        res.json({ standings });
    } catch (error) {
        console.error('Error fetching standings:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

contestRouter.post('/:code/join', authenticateToken, async (req, res) => {
    const { code } = req.params;
    const {userId} = req.user;

    try {
        const contest = await prisma.contest.findUnique({
            where: { code }
        });

        if (!contest) {
            return res.status(404).json({ message: 'Contest not found' });
        }

        const existingParticipant = await prisma.participant.findFirst({
            where: {
                userId,
                contestId: contest.id
            }
        });

        if (existingParticipant) {
            return res.status(400).json({ message: 'User is already in the contest' });
        }

        const addUser = await prisma.participant.create({
            data: {
                userId,
                contestId: contest.id
            }
        });

        res.json({ message: 'User joined the contest successfully' });
    } catch (error) {
        console.error('Error joining contest:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

contestRouter.post('/:code/leave', authenticateToken, async (req, res) => {
    const { code } = req.params;
    const {userId} = req.user;

    try {
        const contest = await prisma.contest.findUnique({
            where: { code }
        });

        if (!contest) {
            return res.status(404).json({ message: 'Contest not found' });
        }

        const existingParticipant = await prisma.participant.findFirst({
            where: {
                userId,
                contestId: contest.id
            }
        });

        if (!existingParticipant) {
            return res.status(400).json({ message: 'User is not in the contest' });
        }

        const removeUser = await prisma.participant.deleteMany({
            where: {
                userId,
                contestId: contest.id
            }
        });

        res.json({ message: 'User left the contest successfully' });
    } catch (error) {
        console.error('Error leaving contest:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

export default contestRouter;