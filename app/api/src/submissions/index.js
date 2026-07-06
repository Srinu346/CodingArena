import express from 'express';
import {authenticateToken} from '../../middleware/index.js';
import prisma from "@repo/db";
import contestParticipantMiddleware from '../../middleware/contestParticipant.js';
import contestExistenceMiddleware from '../../middleware/contestExistence.js';
import problemCheckMiddleware from '../../middleware/problemCheck.js';
import {
    CODE_EXECUTION_JOB_TYPES,
    codeExecutionQueue,
    enqueueCodeExecutionJob
} from '../queues/codeExecutionQueue.js';

const submissionsRouter = express.Router();

submissionsRouter.post('/:code/problems/:problemId/submit', authenticateToken,  contestExistenceMiddleware, contestParticipantMiddleware, problemCheckMiddleware, async (req, res) => {
    const { userCode, language } = req.body ?? {};
    const { userId } = req.user;
    const { id: contestId } = req.contest;
    const { problemId } = req.problem;
    console.log(`Submitting solution for userId: ${userId}, contestId: ${contestId}, problemId: ${problemId}`);
    try {
        const submission = await prisma.submission.create({
            data: {
                userId,
                problemId: Number(problemId),
                contestId,
                code: userCode,
                language
            }
        });

        const job = await enqueueCodeExecutionJob({
            type: CODE_EXECUTION_JOB_TYPES.SUBMIT,
            submissionId: submission.id,
        });

        res.status(201).json({
            message: 'Submission queued for execution',
            submissionId: submission.id,
            jobId: job.id,
            queueName: job.queueName
        });
    } catch (error) {
        console.error('Error submitting solution:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

submissionsRouter.post('/:code/problems/:problemId/run', authenticateToken, contestExistenceMiddleware, contestParticipantMiddleware, problemCheckMiddleware, async (req, res) => {
    const { problemId } = req.problem;
    const { userCode, language } = req.body ?? {};
    const { userId } = req.user;
    const { id: contestId } = req.contest;

    try {
        const job = await enqueueCodeExecutionJob({
            type: CODE_EXECUTION_JOB_TYPES.RUN,
            userId,
            contestId,
            problemId,
            code: userCode,
            language
        });

        res.status(202).json({
            message: 'Run request queued for execution',
            jobId: job.id,
            queueName: job.queueName
        });
    } catch (error) {
        console.error('Error running solution:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

submissionsRouter.get('/:code/problems/:problemId/submissions', authenticateToken, contestExistenceMiddleware, contestParticipantMiddleware, problemCheckMiddleware, async (req, res) => {
    const { problemId } = req.problem;
    const { userId } = req.user;
    const { id: contestId } = req.contest;

    try {
        const submissions = await prisma.submission.findMany({
            where: {
                userId,
                problemId: Number(problemId),
                contestId
            }
        });

        res.status(200).json({ submissions });
    } catch (error) {
        console.error('Error fetching submissions:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

submissionsRouter.get('/jobs/:jobId', authenticateToken, async (req,res)=> {
    const jobId = req.params.jobId;

    const job = await codeExecutionQueue.getJob(jobId);

    if(!job){
        return res.status(404).json({
            error : "Job Not Found"
        })
    }

    const state = await job.getState();

    res.json({
        state,
        return: job.returnvalue
    })
})

submissionsRouter.get('/', authenticateToken, (req, res) => {
    res.send('Welcome to the Submissions API');
});

export default submissionsRouter;
