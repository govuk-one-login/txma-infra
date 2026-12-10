import { GetFunctionConfigurationCommand } from '@aws-sdk/client-lambda'
import { OperationParams } from '../../types/lambdaOperation.js'
import { lambdaClient } from './lambdaClient.js'

export const getFunctionConfiguration = async (
  operationParams: OperationParams
) => {
  const { $metadata, ...configuration } = await lambdaClient.send(
    new GetFunctionConfigurationCommand({
      FunctionName: operationParams.functionName
    })
  )

  return configuration
}
