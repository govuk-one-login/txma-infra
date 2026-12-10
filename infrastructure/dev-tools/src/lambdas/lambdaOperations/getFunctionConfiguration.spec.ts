import { describe, expect, it } from 'vitest'
import {
  GetFunctionConfigurationCommand,
  LambdaClient
} from '@aws-sdk/client-lambda'
import { mockClient } from 'aws-sdk-client-mock'
import 'aws-sdk-client-mock-vitest/extend'
import { TEST_FUNCTION_NAME } from '../../utils/tests/constants/testConstants.js'
import { getFunctionConfiguration } from './getFunctionConfiguration.js'

const lambdaMock = mockClient(LambdaClient)

describe('getFunctionConfiguration', () => {
  it('returns the function configuration without the response metadata', async () => {
    lambdaMock.on(GetFunctionConfigurationCommand).resolves({
      $metadata: { httpStatusCode: 200 },
      FunctionName: 'test-function',
      Environment: { Variables: { A_VARIABLE: 'a value' } }
    })

    const configuration = await getFunctionConfiguration({
      functionName: TEST_FUNCTION_NAME
    })

    expect(lambdaMock).toHaveReceivedCommandWith(
      GetFunctionConfigurationCommand,
      { FunctionName: TEST_FUNCTION_NAME }
    )
    expect(configuration).toEqual({
      FunctionName: 'test-function',
      Environment: { Variables: { A_VARIABLE: 'a value' } }
    })
  })
})
