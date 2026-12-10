import { beforeEach, describe, expect, it } from 'vitest'
import {
  LambdaClient,
  ListEventSourceMappingsCommand
} from '@aws-sdk/client-lambda'
import { mockClient } from 'aws-sdk-client-mock'
import 'aws-sdk-client-mock-vitest/extend'
import { TEST_FUNCTION_NAME } from '../../utils/tests/constants/testConstants.js'
import { listEventSourceMappings } from './listEventSourceMappings.js'

const lambdaMock = mockClient(LambdaClient)

describe('listEventSourceMappings', () => {
  beforeEach(() => {
    lambdaMock.reset()
  })

  it('returns every event source mapping for the function across pages', async () => {
    lambdaMock
      .on(ListEventSourceMappingsCommand)
      .resolvesOnce({
        EventSourceMappings: [{ UUID: 'first' }],
        NextMarker: 'next-page'
      })
      .resolvesOnce({ EventSourceMappings: [{ UUID: 'second' }] })

    const mappings = await listEventSourceMappings({
      functionName: TEST_FUNCTION_NAME
    })

    expect(mappings).toEqual([{ UUID: 'first' }, { UUID: 'second' }])
    expect(lambdaMock).toHaveReceivedCommandTimes(
      ListEventSourceMappingsCommand,
      2
    )
    expect(lambdaMock).toHaveReceivedNthCommandWith(
      ListEventSourceMappingsCommand,
      1,
      { FunctionName: TEST_FUNCTION_NAME, Marker: undefined }
    )
    expect(lambdaMock).toHaveReceivedNthCommandWith(
      ListEventSourceMappingsCommand,
      2,
      { FunctionName: TEST_FUNCTION_NAME, Marker: 'next-page' }
    )
  })

  it('returns an empty list when the function has no event source mappings', async () => {
    lambdaMock.on(ListEventSourceMappingsCommand).resolves({})

    expect(
      await listEventSourceMappings({ functionName: TEST_FUNCTION_NAME })
    ).toEqual([])
  })
})
