import { randomUUID } from 'node:crypto';
import { Queue } from 'bullmq';
import prisma from '@repo/db';

export const CODE_EXECUTION_QUEUE = process.env.CODE_EXECUTION_QUEUE || 'code-execution-jobs';

export const CODE_EXECUTION_JOB_TYPES = {
    RUN: 'run',
    SUBMIT: 'submit'
};

export function getRedisConnectionOptions() {
    const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6379');

    return {
        host: redisUrl.hostname,
        port: Number(redisUrl.port || 6379),
        username: redisUrl.username || undefined,
        password: redisUrl.password || undefined,
        db: Number(redisUrl.pathname.replace('/', '') || 0),
        maxRetriesPerRequest: null
    };
}

export const codeExecutionQueue = new Queue(CODE_EXECUTION_QUEUE, {
    connection: getRedisConnectionOptions(),
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 1000
        },
        removeOnComplete: {
            age: 60 * 60,
            count: 1000
        },
        removeOnFail: {
            age: 24 * 60 * 60
        }
    }
});

export async function enqueueCodeExecutionJob({
    type,
    submissionId = null,
    userId = null,
    contestId = null,
    problemId = null,
    code = null,
    language = null
}) {
    if (!Object.values(CODE_EXECUTION_JOB_TYPES).includes(type)) {
        throw new Error(`Invalid code execution job type: ${type}`);
    }

    const submission = submissionId ? await prisma.submission.findUnique({ where: { id: submissionId } }) : null;

    if (submissionId && !submission) {
        throw new Error(`Submission with ID ${submissionId} not found`);
    }

    const jobData = {
        type,
        userId: submission?.userId ?? userId,
        contestId: submission?.contestId ?? contestId,
        problemId: Number(submission?.problemId ?? problemId),
        submissionId,
        code: submission?.code ?? code,
        language: submission?.language ?? language,
        status: 'queued',
        createdAt: new Date().toISOString()
    };

    if (!jobData.userId || !jobData.contestId || !jobData.problemId || !jobData.code || !jobData.language) {
        throw new Error('Code execution job is missing required data');
    }

    if (submissionId) {
        await prisma.submission.update({
            where: { id: submissionId },
            data: { verdict: 'Queued' }
        });
    }

    const job = await codeExecutionQueue.add(type, jobData, {
        jobId: `${type}-${submissionId ?? randomUUID()}`
    });

    return {
        ...jobData,
        id: job.id,
        queueName: CODE_EXECUTION_QUEUE
    };
}

export async function closeCodeExecutionQueue() {
    await codeExecutionQueue.close();
}
