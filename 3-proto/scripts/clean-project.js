import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "..");

// 1. Remove src/features/demo
const demoFeaturePath = path.join(rootDir, "src", "features", "demo");
if (fs.existsSync(demoFeaturePath)) {
  console.log("🗑️  Removing Demo feature...");
  fs.rmSync(demoFeaturePath, { recursive: true, force: true });
}

// 2. Reset App.tsx
const appTsxPath = path.join(rootDir, "src", "app", "App.tsx");
const cleanAppContent = `import { DevToolbar } from "@/components/debug/DevToolbar";
import { ThemeToggle } from "@/components/common/ThemeToggle";

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col items-center justify-center gap-4">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Ready to build</h1>
        <p className="text-muted-foreground">Start editing src/app/App.tsx to create your app.</p>
      </div>
      
      <div className="flex items-center gap-2">
        <ThemeToggle />
      </div>

      <DevToolbar />
    </div>
  );
}

export default App;
`;

console.log("✨ Resetting App.tsx...");
fs.writeFileSync(appTsxPath, cleanAppContent, "utf-8");

console.log("✅ Project cleaned! You are ready to start.");
