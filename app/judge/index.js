import 'dotenv/config';
import { Worker } from 'bullmq';
import prisma from '@repo/db';
import {mkdir, writeFile, rm} from 'fs/promises';
import path from 'path';
import os from 'os';
import {
    CODE_EXECUTION_JOB_TYPES,
    CODE_EXECUTION_QUEUE,
    getRedisConnectionOptions
} from '../api/src/queues/codeExecutionQueue.js';
import { compileCppCode } from './compiler/cppCompiler.js';
import { runCppCode } from './runner/cppCodeRunner.js';

console.log(CODE_EXECUTION_QUEUE, CODE_EXECUTION_JOB_TYPES);

async function updateSubmissionVerdict(submissionId, verdict) {
    if (!submissionId) {
        return;
    }

    await prisma.submission.update({
        where: { id: submissionId },
        data: { verdict }
    });
}

async function runJudge(jobData) {
    let sourceCode;
    let language;
    let submission;

    if (jobData.type === CODE_EXECUTION_JOB_TYPES.RUN) {
        sourceCode = jobData.code;
        language = jobData.language;
    } else {
        submission = await prisma.submission.findUnique({
            where: {
                id: jobData.submissionId
            }
        });

        if (!submission) {
            throw new Error("Submission not found");
        }

        sourceCode = submission.code;
        language = submission.language;
    }

    const problemId = jobData.problemId || submission.problemId;
    if(!problemId){
        throw new Error(`Problem with ID ${problemId} not found`);
    }

    const problem = await prisma.problem.findUnique({
        where: {id: Number(problemId)},
        include:{ TestCases: true}
    })

    if (!problem) {
        throw new Error(`Problem with ID ${problemId} not found`);
    }

    const testCases = jobData.type === CODE_EXECUTION_JOB_TYPES.RUN
        ? problem.TestCases.filter((tc) => !tc.hidden)
        : problem.TestCases;

    const workDir = path.join(
        os.tmpdir(),
        `submission-${Date.now()}-${Math.random().toString(36).slice(2)}`
    )

    const sourceFilePath = path.join(workDir,'solution.cpp');

    const executableFilePath = path.join(workDir,
        process.platform === 'win32'?
            'solution.exe':
            'solution'
    );

    try {
        try {
        const executable = await compileCppCode({sourceCode,sourceFilePath,executableFilePath,workDir});
    } catch (error){
        return {
            verdict : "Compilation Error",
        }
    }

    for(const testcases of testCases){
        try {
            const output = await runCppCode({workDir, input:testcases.input, limits:{
                time:problem.timeLimit,
                memory:problem.memoryLimit
            }});

            console.log("Input:");
            console.log(testcases.input);

            console.log("Expected:");
            console.log(testcases.output);

            console.log("Actual:");
            console.log(output);

            if(output.trim() !== testcases.output.trim()){
                return {
                    verdict: 'Wrong Answer',
                    problemId: problem.id,
                    testcaseId: testcases.id
                }
            }
        } catch (error) {
            return {
                verdict : error.verdict,
                problemId: problem.id,
                stderr: error.stderr || '',
                signal: error.signal || ''
            }
        }
    }

    return {
        verdict: 'Accepted',
        problemId: problem.id,
        testCaseCount: testCases.length
    };
    } finally {
        await rm(workDir, {
            recursive: true,
            force: true
        })
    }
}

const worker = new Worker(
    CODE_EXECUTION_QUEUE,
    async (job) => {
        const jobData = job.data;

        console.log(`[judge] Picked ${job.name} job ${job.id}`);
        await job.updateProgress(10);

        if (jobData.type === CODE_EXECUTION_JOB_TYPES.SUBMIT) {
            await updateSubmissionVerdict(jobData.submissionId, 'Processing');
        }

        const result = await runJudge(jobData);
        await job.updateProgress(90);

        if (jobData.type === CODE_EXECUTION_JOB_TYPES.SUBMIT) {
            await updateSubmissionVerdict(jobData.submissionId, result.verdict);
        }

        await job.updateProgress(100);
        return result;
    },
    {
        connection: getRedisConnectionOptions(),
        concurrency: Number(process.env.JUDGE_CONCURRENCY || 1)
    }
);

worker.on('completed', (job, result) => {
    console.log(`[judge] Completed job ${job.id}:`, result);
});

worker.on('failed', async (job, error) => {
    console.error(`[judge] Failed job ${job?.id}:`, error);

    if (job?.data?.type === CODE_EXECUTION_JOB_TYPES.SUBMIT) {
        await updateSubmissionVerdict(job.data.submissionId, 'Judge Error');
    }
});

const shutdown = async () => {
    console.log('[judge] Shutting down worker');
    await worker.close();
    await prisma.$disconnect();
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

console.log(`[judge] Listening on BullMQ queue "${CODE_EXECUTION_QUEUE}"`);