import {mkdir, writeFile, chmod} from 'fs/promises';
import {LOCAL_MODE, sandboxSpawnOptions} from '../sandbox.js';
import {spawn} from 'child_process';

export async function compileCppCode({sourceCode, sourceFilePath, executableFilePath, workDir}) {

    try {
        await mkdir(workDir, {recursive: true});
        await writeFile(sourceFilePath, sourceCode);
    } catch (error) {
        console.error('Error writing source code to file:', error);
        throw new Error('Failed to write source code to file');
    }

    if (LOCAL_MODE) {
        await chmod(workDir, 0o777);
        await chmod(sourceFilePath, 0o644);
    }

    const compileProcess = LOCAL_MODE
        ? spawn("g++", ["solution.cpp", "-o", "solution"], {
            cwd: workDir,
            timeout: 20000,
            ...sandboxSpawnOptions()
        })
        : spawn("docker", [
        "run",
        "--rm",
        "-v",
        `${workDir}:/workspace`,
        "-w",
        "/workspace",
        "cpp-judge",
        "g++",
        "solution.cpp",
        "-o",
        "solution"
    ]);
    let stderr = '';

    await new Promise((resolve,reject)=>{
        compileProcess.stderr.on('data',(data)=>{
            stderr += data.toString();
        })
        compileProcess.on('close', (exitCode)=>{
            if(exitCode === 0){
                resolve();
            } else {
                reject({
                    verdict: "Compilation Error",
                    stderr,
                    exitCode,
                    success: false
                });
            }
        })
    })

    return executableFilePath;
}