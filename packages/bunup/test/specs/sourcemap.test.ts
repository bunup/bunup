import { beforeEach, describe, expect, it } from "bun:test";
import { cleanProjectDir, createProject, findFile, runBuild, validateBuildFiles } from "../utils";

describe("Sourcemaps of renamed entries", () => {
	beforeEach(() => {
		cleanProjectDir();
	});

	it("should write a linked sourcemap per format with 'type: module' in package.json", async () => {
		createProject({
			"src/index.ts": "export const x = 1;",
			"package.json": `{"type": "module"}`,
		});

		const result = await runBuild({
			entry: "src/index.ts",
			format: ["esm", "cjs"],
			sourcemap: "linked",
		});

		expect(result.success).toBe(true);
		expect(
			validateBuildFiles(result, {
				expectedFiles: ["index.js", "index.js.map", "index.cjs", "index.cjs.map"],
			}),
		).toBe(true);

		expect(findFile(result, "index", ".js")?.content).toContain(
			"//# sourceMappingURL=index.js.map",
		);
		expect(findFile(result, "index", ".cjs")?.content).toContain(
			"//# sourceMappingURL=index.cjs.map",
		);
		expect(findFile(result, "index", ".cjs.map")?.content).not.toBe(
			findFile(result, "index", ".js.map")?.content,
		);
	});

	it("should write a linked sourcemap per format without package type", async () => {
		createProject({
			"src/index.ts": "export const x = 1;",
		});

		const result = await runBuild({
			entry: "src/index.ts",
			format: ["esm", "cjs"],
			sourcemap: "linked",
		});

		expect(result.success).toBe(true);
		expect(
			validateBuildFiles(result, {
				expectedFiles: ["index.mjs", "index.mjs.map", "index.js", "index.js.map"],
			}),
		).toBe(true);

		expect(findFile(result, "index", ".mjs")?.content).toContain(
			"//# sourceMappingURL=index.mjs.map",
		);
		expect(findFile(result, "index", ".js")?.content).toContain(
			"//# sourceMappingURL=index.js.map",
		);
		expect(findFile(result, "index", ".mjs.map")?.content).not.toBe(
			findFile(result, "index", ".js.map")?.content,
		);
	});

	it("should write an external sourcemap per format", async () => {
		createProject({
			"src/index.ts": "export const x = 1;",
			"package.json": `{"type": "module"}`,
		});

		const result = await runBuild({
			entry: "src/index.ts",
			format: ["esm", "cjs"],
			sourcemap: "external",
		});

		expect(result.success).toBe(true);
		expect(
			validateBuildFiles(result, {
				expectedFiles: ["index.js", "index.js.map", "index.cjs", "index.cjs.map"],
			}),
		).toBe(true);
	});
});
