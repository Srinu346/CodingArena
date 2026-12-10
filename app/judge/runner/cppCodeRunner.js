import { spawn } from "child_process"
import { LOCAL_MODE, sandboxSpawnOptions } from "../sandbox.js";
import { getRuntimeError } from "../runtimeErrors.js";

export async function runCppCode ({workDir, input, limits}){
    return new Promise ((resolve,reject)=>{
        const child = LOCAL_MODE
            ? spawn("prlimit", [
                `--as=${Number(limits.memory) * 1024 * 1024}`,
                "--nproc=64",
                "--nofile=64",
                "--fsize=16777216",
                "--cpu=" + Math.max(1, Math.ceil(limits.time / 1000) + 1),
                "--",
                "./solution"
            ], { cwd: workDir, ...sandboxSpawnOptions() })
            : spawn("docker", [
                            "run",
                            "--rm",
                            "-i",

                            "--network=none",
                            "--cpus=1",
                            `--memory=${limits.memory}m`,
                            `--memory-swap=${limits.memory}m`,
                            "--pids-limit=64",

                            "--cap-drop=ALL",
                            "--security-opt",
                            "no-new-privileges",

                            "--read-only",
                            "--tmpfs",
                            "/tmp:rw,size=16m",

                            "--ulimit",
                            "nofile=64:64",

                            "-v",
                            `${workDir}:/workspace`,

                            "-w",
                            "/workspace",

                            "cpp-judge",
                            "./solution"
                        ]);
        const timer = setTimeout(() => {
            child.kill();             
            reject({
                verdict: 'Time Limit Exceeded',
                success: false
            });
        }, limits.time);

        let stdout = '';
        child.stdout.on('data',(data)=>{
            stdout += data.toString();
        })

        let stderr = '';
        child.stderr.on('data',(data)=>{
            stderr += data.toString();
        })

        child.on('close',(code,signal)=>{
            clearTimeout(timer);
            if(code === 0){
                resolve(stdout);
            } else {
                reject ({
                    verdict: getRuntimeError(signal),
                    stderr,
                    signal,
                    exitCode:code,
                    success: false
                });
            }
        })

        child.stdin.write(input);
        child.stdin.end();
    })
    
}
    