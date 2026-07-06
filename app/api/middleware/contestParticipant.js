import prisma from "@repo/db";

const contestParticipantMiddleware = async (req, res, next) => {
    const { code } = req.params;
    const {userId} = req.user;

    try {
        const contest = req.contest;

        if (!contest) {
            return res.status(404).json({ error: 'Contest not found' });
        }

        const participant = contest.participants.find(p => p.userId === userId);

        if (!participant) {
            return res.status(403).json({ error: 'User is not a participant of this contest' });
        }

        next();
    } catch (error) {
        console.error('Error in contestParticipantMiddleware:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export default contestParticipantMiddleware;