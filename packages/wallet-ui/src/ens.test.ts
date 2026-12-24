import { resolveEnsAddress, resolveEnsName } from '@yearn/wallet-ui/ens'
import { describe, expect, it, vi } from 'vitest'

const ADDRESS = '0x5b0D3243c78fB9d4AC035fB2384FFdf7A9eF6396'

describe('ENS entry', () => {
  it('normalizes the name and resolves it through the universal resolver', async () => {
    const getEnsAddress = vi.fn().mockResolvedValue(ADDRESS)
    expect(await resolveEnsAddress({ getEnsAddress }, 'GALLOWAY.eth')).toEqual({
      name: 'galloway.eth',
      address: ADDRESS
    })
    expect(getEnsAddress).toHaveBeenCalledWith({ name: 'galloway.eth' })
  })
  it('never reads the ENSv1 registry when the universal resolver has no address', async () => {
    const readContract = vi.fn()
    const client = { getEnsAddress: vi.fn().mockResolvedValue(null), readContract }
    expect(await resolveEnsAddress(client, 'no-record.eth')).toEqual({ name: 'no-record.eth', address: null })
    expect(readContract).not.toHaveBeenCalled()
  })
  it('keeps failed lookups distinct from a genuine missing address', async () => {
    const getEnsAddress = vi.fn().mockRejectedValue(new Error('RPC unavailable'))
    await expect(resolveEnsAddress({ getEnsAddress }, 'galloway.eth')).rejects.toThrow('RPC unavailable')
  })
})

describe('ENS wallet labels', () => {
  it('uses the verified universal name', async () => {
    const getEnsName = vi.fn().mockResolvedValue('verified.eth')
    await expect(resolveEnsName({ getEnsName }, ADDRESS)).resolves.toBe('verified.eth')
    expect(getEnsName).toHaveBeenCalledWith({ address: ADDRESS })
  })
  it('keeps the address label without reading an ENSv1 reverse record', async () => {
    const readContract = vi.fn()
    const client = { getEnsName: vi.fn().mockResolvedValue(null), readContract }
    await expect(resolveEnsName(client, ADDRESS)).resolves.toBeNull()
    expect(readContract).not.toHaveBeenCalled()
  })
})
