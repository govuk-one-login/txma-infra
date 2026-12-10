import { Context } from 'aws-lambda'
import { LambdaOperation } from '../../types/lambdaOperation.js'
import { initialiseLogger, logger } from '../../utils/logger.js'
import { getFunctionConfiguration } from './getFunctionConfiguration.js'
import { listEventSourceMappings } from './listEventSourceMappings.js'
import { ERROR_CODES } from '../../utils/errorCodes.js'
import { sanitise } from '../../utils/sanitise.js'

export const handler = async (
  lambdaOperation: LambdaOperation,
  context: Context
) => {
  initialiseLogger(context)

  const startTime = Date.now()
  logger.info('Handler started', {
    operation: sanitise(lambdaOperation?.operation)
  })

  if (!lambdaOperation?.params?.functionName) {
    logger.error('Handler failed due to invalid parameters', {
      outcome: 'failure',
      duration: Date.now() - startTime,
      error: {
        code: ERROR_CODES.DT013,
        message: 'Function called with invalid parameters'
      }
    })
    throw Error('Function called with invalid parameters')
  }

  let result
  const operation = lambdaOperation.operation

  switch (operation) {
    case 'LIST_EVENT_SOURCE_MAPPINGS':
      result = await listEventSourceMappings(lambdaOperation.params)
      break
    case 'GET_FUNCTION_CONFIGURATION':
      result = await getFunctionConfiguration(lambdaOperation.params)
      break
    default:
      logger.error('Lambda operation not recognised', {
        outcome: 'failure',
        duration: Date.now() - startTime,
        error: {
          code: ERROR_CODES.DT014,
          message: 'Lambda operation not recognised',
          operation: sanitise(operation)
        }
      })
      throw Error('Lambda operation not recognised')
  }

  logger.info('Handler completed', {
    outcome: 'success',
    duration: Date.now() - startTime,
    operation,
    functionName: sanitise(lambdaOperation.params.functionName)
  })

  return result
}
