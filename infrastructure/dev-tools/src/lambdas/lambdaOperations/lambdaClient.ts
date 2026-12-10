import { LambdaClient } from '@aws-sdk/client-lambda'
import { getEnv } from '../../utils/getEnv.js'

export const lambdaClient = new LambdaClient({
  region: getEnv('AWS_REGION')
})
