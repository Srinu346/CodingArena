export function getRuntimeError(signal) {
    switch (signal) {
    case "SIGSEGV":
        return "Segmentation Fault";

    case "SIGFPE":
        return "Floating Point Exception";

    case "SIGABRT":
        return "Aborted";

    case "SIGILL":
        return "Illegal Instruction";

    case "SIGBUS":
        return "Bus Error";

    case "SIGKILL":
        return "Killed";

    default:
        return "Runtime Error";
    }
}