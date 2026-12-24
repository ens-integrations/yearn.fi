import type { Address, PublicClient } from 'viem'
import { normalize } from 'viem/ens'

// Resolve only through viem's universal resolver. The ENSv1 registry keeps stale
// records for names that expired or moved to ENSv2, so never fall back to it.
export async function resolveEnsAddress(client: Pick<PublicClient, 'getEnsAddress'>, input: string) {
  const name = normalize(input)
  return { name, address: await client.getEnsAddress({ name }) }
}

// The universal resolver also confirms that the name resolves back to this wallet.
export async function resolveEnsName(client: Pick<PublicClient, 'getEnsName'>, address: Address) {
  return client.getEnsName({ address })
}
