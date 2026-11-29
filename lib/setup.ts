import { exec } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { promisify } from "node:util";

const execAsync = promisify(exec);

const question = (query: string): Promise<string> => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans);
    }),
  );
};

const checkStripeCLI = async () => {
  console.log(
    "Step 1: Checking if Stripe CLI is installed and authenticated...",
  );
  try {
    await execAsync("stripe --version");
    console.log("Stripe CLI is installed.");

    // Check if Stripe CLI is authenticated
    try {
      await execAsync("stripe config --list");
      console.log("Stripe CLI is authenticated.");
    } catch (error) {
      console.log(
        `Stripe CLI is not authenticated or the authentication has expired. ${error}`,
      );
      console.log("Please run: stripe login");
      const answer = await question(
        "Have you completed the authentication? (y/n): ",
      );
      if (answer.toLowerCase() !== "y") {
        console.log(
          "Please authenticate with Stripe CLI and run this script again.",
        );
        process.exit(1);
      }

      // Verify authentication after user confirms login
      try {
        await execAsync("stripe config --list");
        console.log("Stripe CLI authentication confirmed.");
      } catch (error) {
        console.error(`Failed to verify Stripe CLI authentication. ${error}`);
        process.exit(1);
      }
    }
  } catch (error) {
    console.error(`Stripe CLI is not installed. ${error}`);
    console.log("To install Stripe CLI, follow these steps:");
    console.log("1. Visit: https://docs.stripe.com/stripe-cli");
    console.log(
      "2. Download and install the Stripe CLI for your operating system. Remember to add it to your PATH.",
    );
    console.log("3. After installation, run: stripe login");
    console.log(
      "After installation and authentication, please run this setup script again.",
    );
    process.exit(1);
  }
};

const setupLocalDatabase = async () => {
  console.log("Step 2: Creating the local D1 database");
  try {
    // Applies lib/db/migrations to the local D1 database that `pnpm dev` uses.
    await execAsync("pnpm db:migrate");
    console.log("Local D1 database is ready.");
  } catch (error) {
    console.error(`Failed to create the local D1 database. ${error}`);
    process.exit(1);
  }
};

const promptForStripeSecretKey = async (): Promise<string> => {
  console.log("Step 3: Getting Stripe Secret Key");
  console.log(
    "You can find your Stripe Secret Key at: https://dashboard.stripe.com/test/apikeys Refer to the README.md for more details.",
  );
  return await question("Enter your Stripe Secret Key: ");
};

const setupStripeWebhook = async (): Promise<string> => {
  console.log("Step 4: Creating Stripe webhook...");
  try {
    const { stdout } = await execAsync("stripe listen --print-secret");
    const match = stdout.match(/whsec_[a-zA-Z0-9]+/);
    if (!match) {
      throw new Error("Failed to extract Stripe webhook secret");
    }
    console.log("Stripe webhook created.");
    return match[0];
  } catch (error) {
    console.error(
      "Failed to create Stripe webhook. Check your Stripe CLI installation and permissions.",
    );
    if (os.platform() === "win32") {
      console.log(
        "Note: On Windows, you may need to run this script as an administrator.",
      );
    }
    throw error;
  }
};

const promptForClerkKeys = async (): Promise<{
  publishableKey: string;
  secretKey: string;
}> => {
  console.log("Step 5: Getting Clerk Keys");
  console.log(
    "You can find your Clerk keys at: https://dashboard.clerk.com/ Refer to the README.md for more details.",
  );
  const publishableKey = await question("Enter your Clerk Publishable Key: ");
  const secretKey = await question("Enter your Clerk Secret Key: ");
  return { publishableKey, secretKey };
};

const promptForAnthropicApiKey = async (): Promise<string> => {
  console.log("Step 6: Getting Anthropic API Key");
  console.log(
    "You can find your Anthropic API Key at: https://www.anthropic.com/ Refer to the README.md for more details.",
  );
  return await question("Enter your Anthropic API Key: ");
};

const promptForGitHubOAuth = async (): Promise<void> => {
  console.log("Step 7: Setting up GitHub OAuth");
  console.log("Create a GitHub OAuth App as described in the README.md file.");
  console.log('Check "Github OAuth" section for more details.');

  const confirmed = await question("Have you completed these steps? (y/n): ");
  if (confirmed.toLowerCase() !== "y") {
    console.log("Please complete the GitHub OAuth setup before continuing.");
    process.exit(1);
  }
};

const promptForGitHubTOTP = async (): Promise<string | undefined> => {
  console.log("\nStep 8: GitHub 2FA TOTP Setup (Optional)");
  console.log(
    "If you want to test GitHub 2FA login, you'll need to add a TOTP secret.",
  );

  const setupNow = await question(
    "Would you like to set up GitHub 2FA TOTP now? (y/n): ",
  );

  if (setupNow.toLowerCase() === "y") {
    return await question(
      "Enter your GitHub TOTP secret (from repo settings > Password and Authentication): ",
    );
  }
  return undefined;
};

const writeEnvFile = async (envVars: Record<string, string>) => {
  console.log("Step 8: Writing environment variables to .env.local");
  const envContent = Object.entries(envVars)
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  await fs.writeFile(path.join(process.cwd(), ".env.local"), envContent);
  console.log(".env.local file created with the necessary variables.");
};

const main = async () => {
  await checkStripeCLI();

  await setupLocalDatabase();

  const STRIPE_SECRET_KEY = await promptForStripeSecretKey();
  const STRIPE_WEBHOOK_SECRET = await setupStripeWebhook();
  const {
    publishableKey: NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    secretKey: CLERK_SECRET_KEY,
  } = await promptForClerkKeys();
  const ANTHROPIC_API_KEY = await promptForAnthropicApiKey();
  await promptForGitHubOAuth();
  const GITHUB_TOTP_SECRET = (await promptForGitHubTOTP()) || "";
  const CLERK_SIGN_IN_FALLBACK_REDIRECT_URL = "/dashboard";
  const CLERK_SIGN_UP_FALLBACK_REDIRECT_URL = "/dashboard";
  const NEXT_PUBLIC_CLERK_SIGN_IN_URL = "/signin";
  const NEXT_PUBLIC_CLERK_SIGN_UP_URL = "/signup";
  const NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL = "/dashboard";

  await writeEnvFile({
    CLERK_SIGN_IN_FALLBACK_REDIRECT_URL,
    CLERK_SIGN_UP_FALLBACK_REDIRECT_URL,
    NEXT_PUBLIC_CLERK_SIGN_IN_URL,
    NEXT_PUBLIC_CLERK_SIGN_UP_URL,
    STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET,
    NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL,
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    CLERK_SECRET_KEY,
    ANTHROPIC_API_KEY,
    GITHUB_TOTP_SECRET,
  });

  console.log("🎉 Setup completed successfully!");
};

main().catch(console.error);
