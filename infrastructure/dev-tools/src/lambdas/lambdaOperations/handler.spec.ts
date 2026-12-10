import { vi, describe, expect, it } from 'vitest'

import { LambdaOperation, Operation } from '../../types/lambdaOperation.js'
import { TEST_FUNCTION_NAME } from '../../utils/tests/constants/testConstants.js'
import { mockLambdaContext } from '../../utils/tests/mocks/mockLambdaContext.js'
import { getFunctionConfiguration } from './getFunctionConfiguration.js'
import { listEventSourceMappings } from './listEventSourceMappings.js'
import { handler } from './handler.js'

vi.mock('../../utils/logger.js', () => ({
  initialiseLogger: vi.fn(),
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
}))
vi.mock('../../utils/errorCodes.js', () => ({
  ERROR_CODES: {
    DT013: 'DT013',
    DT014: 'DT014'
  }
}))
vi.mock('./listEventSourceMappings.js', () => ({
  listEventSourceMappings: vi.fn()
}))
vi.mock('./getFunctionConfiguration.js', () => ({
  getFunctionConfiguration: vi.fn()
}))

describe('lambda operations handler', () => {
  const lambdaOperation = (operation: Operation): LambdaOperation => ({
    operation,
    params: { functionName: TEST_FUNCTION_NAME }
  })

  it('returns the event source mappings for a LIST_EVENT_SOURCE_MAPPINGS operation', async () => {
    const mappings = [{ UUID: 'a-mapping', State: 'Enabled' }]
    vi.mocked(listEventSourceMappings).mockResolvedValue(mappings)

    const result = await handler(
      lambdaOperation('LIST_EVENT_SOURCE_MAPPINGS'),
      mockLambdaContext
    )

    expect(listEventSourceMappings).toHaveBeenCalledWith({
      functionName: TEST_FUNCTION_NAME
    })
    expect(result).toEqual(mappings)
  })

  it('returns the function configuration for a GET_FUNCTION_CONFIGURATION operation', async () => {
    const configuration = {
      FunctionName: 'test-function',
      Environment: { Variables: { A_VARIABLE: 'a value' } }
    }
    vi.mocked(getFunctionConfiguration).mockResolvedValue(configuration)

    const result = await handler(
      lambdaOperation('GET_FUNCTION_CONFIGURATION'),
      mockLambdaContext
    )

    expect(getFunctionConfiguration).toHaveBeenCalledWith({
      functionName: TEST_FUNCTION_NAME
    })
    expect(result).toEqual(configuration)
  })

  it('throws an error when the lambda operation is not recognised', async () => {
    await expect(
      handler(lambdaOperation('something else' as Operation), mockLambdaContext)
    ).rejects.toThrow('Lambda operation not recognised')
  })

  it.each([
    ['undefined params', undefined],
    [
      'no function name',
      { operation: 'LIST_EVENT_SOURCE_MAPPINGS', params: {} }
    ]
  ])('throws an error when called with %s', async (_, params) => {
    await expect(
      handler(params as unknown as LambdaOperation, mockLambdaContext)
    ).rejects.toThrow('Function called with invalid parameters')
  })
})
