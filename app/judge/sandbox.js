// Local execution mode: used on hosts that cannot give the judge a Docker daemon
// (e.g. Render). The compiler and the compiled solution run directly inside the
// judge container, as an unprivileged user with an empty environment so the
// submitted program cannot read DATABASE_URL, REDIS_URL or the JWT secrets.
export const LOCAL_MODE = process.env.JUDGE_EXECUTION_MODE === 'local';

export const SANDBOX_UID = Number(process.env.JUDGE_SANDBOX_UID || 65534); // nobody

export function sandboxSpawnOptions() {
    if (!LOCAL_MODE) return {};
    return {
        uid: SANDBOX_UID,
        gid: SANDBOX_UID,
        env: { PATH: '/usr/local/bin:/usr/bin:/bin' }
    };
}
