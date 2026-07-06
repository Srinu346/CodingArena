import prisma from "@repo/db";

const problemCheckMiddleware = async (req, res, next) => {
    const {code, problemId} = req.params;
    const {contestId} = req.contest;

    try {
        const problem = await prisma.contestProblem.findFirst({
            where: { contestId, problemId: Number(problemId) },
        });

        if (!problem) {
            return res.status(404).json({ error: 'Problem not found' });
        }

        req.problem = problem;
        next();
    } catch (error) {
        console.error('Error in problemCheckMiddleware:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export default problemCheckMiddleware;