import 'dotenv/config'

function required(name) {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  isProduction: process.env.NODE_ENV === 'production',

  // Intentionally optional — see services/s3Service.js. The server must
  // still start and run (auth, issue CRUD, everything but image upload)
  // when these aren't set, e.g. before AWS credentials are provisioned.
  // AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY are read directly by the AWS
  // SDK's own default credential provider chain (not read here) so that on
  // EC2 with an IAM role attached, no code or env var changes are needed.
  awsRegion: process.env.AWS_REGION || null,
  awsBucket: process.env.AWS_S3_BUCKET_NAME || null,
}
