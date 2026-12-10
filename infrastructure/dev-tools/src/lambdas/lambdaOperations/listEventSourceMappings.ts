import {
  EventSourceMappingConfiguration,
  ListEventSourceMappingsCommand
} from '@aws-sdk/client-lambda'
import { OperationParams } from '../../types/lambdaOperation.js'
import { lambdaClient } from './lambdaClient.js'

export const listEventSourceMappings = async (
  operationParams: OperationParams
) => {
  const mappings: EventSourceMappingConfiguration[] = []
  let marker: string | undefined

  do {
    const response = await lambdaClient.send(
      new ListEventSourceMappingsCommand({
        FunctionName: operationParams.functionName,
        Marker: marker
      })
    )
    mappings.push(...(response.EventSourceMappings ?? []))
    marker = response.NextMarker
  } while (marker)

  return mappings
}
