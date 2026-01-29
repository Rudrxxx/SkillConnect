// Environment variable validation
export const validateEnv = () => {
  const requiredEnvVars = [
    'MONGODB_URI',
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    'CLERK_SECRET_KEY'
  ];

  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName]
  );

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}`
    );
  }
};

// Validate on module load — warn instead of crashing
if (typeof window === 'undefined') {
  try {
    validateEnv();
  } catch (error) {
    console.warn(
      `⚠️ Environment validation warning: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}