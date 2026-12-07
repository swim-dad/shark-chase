// ESLint for the built app (TECH-14). tools/lint.py feeds it the one <script> from dist/index.html and dist/sw.js.
// The point is catching bugs, mainly a misspelled or missing name (no-undef): everything runs in one script,
// so a typo only breaks when that line runs. Style rules stay off.
import js from "@eslint/js";
import globals from "globals";

const bugsOnly = {
  ...js.configs.recommended.rules,
  "no-cond-assign": "off",   // `if(m=v.match(...))` is used on purpose
  "no-empty": "off",         // `try{...}catch(e){}` around localStorage is on purpose
  // Unused function arguments and catch names are harmless; an unused variable may be leftover code (warning only).
  "no-unused-vars": ["warn", { args: "none", caughtErrors: "none" }],
};

export default [
  {
    files: ["app.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      // onb.js hangs these on window for main.js to call
      globals: { ...globals.browser, onbGo: "readonly", onbRT: "readonly", onbUpd: "readonly" },
    },
    rules: bugsOnly,
  },
  {
    files: ["sw.js"],
    languageOptions: { ecmaVersion: 2022, sourceType: "script", globals: { ...globals.serviceworker } },
    // APPVER is read by the page from sw.js's text (REL-19), not used inside the worker
    rules: { ...bugsOnly, "no-unused-vars": ["warn", { args: "none", caughtErrors: "none", varsIgnorePattern: "^APPVER$" }] },
  },
];
