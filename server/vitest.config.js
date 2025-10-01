export default {
    test: {
        environment: "node",
        include: ["**/*.test.js"],   
        exclude: ["node_modules/**", "coverage/**"],
        coverage: {
            provider: "v8",
            reporter: ["text", "html"],
            reportsDirectory: "./coverage",
            all: true,
            include: ["controllers/**/*.js"]
        }
    }
};
