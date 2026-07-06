import {mkdir, writeFile} from 'fs/promises';
import {spawn} from 'child_process';

export async function compileCppCode({sourceCode, sourceFilePath, executableFilePath, workDir}) {

    try {
        await mkdir(workDir, {recursive: true});
        await writeFile(sourceFilePath, sourceCode);
    } catch (error) {
        console.error('Error writing source code to file:', error);
        throw new Error('Failed to write source code to file');
    }

    const compileProcess = spawn("docker", [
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