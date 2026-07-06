import prisma from "@repo/db";

const contestExistenceMiddleware = async (req, res, next) => {
    const { code } = req.params;

    try {
        const contest = await prisma.contest.findUnique({
            where: { code },
            include: {
                problems: true,
                participants: true
            }
        });

        if (!contest) {
            return res.status(404).json({ error: 'Contest not found' });
        }

        req.contest = contest;
        next();
    } catch (error) {
        console.error('Error in contestExistenceMiddleware:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export default contestExistenceMiddleware;