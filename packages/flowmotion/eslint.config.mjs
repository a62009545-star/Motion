import { defineConfig, globalIgnores } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  ...tseslint.configs.recommended,
  hooks.configs.flat["recommended-latest"],
  globalIgnores(["dist/**", "demo/out/**"]),
]);
