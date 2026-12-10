export interface LambdaOperation {
  operation: Operation
  params: OperationParams
}

export interface OperationParams {
  functionName: string
}

export type Operation =
  'LIST_EVENT_SOURCE_MAPPINGS' | 'GET_FUNCTION_CONFIGURATION'
