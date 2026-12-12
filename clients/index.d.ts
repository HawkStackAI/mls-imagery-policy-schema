export interface PolicyLookup {
  record: null | {
    board: { id:string; name:string }
    status:string
    confirmation:{ status:string }
    sources: Record<string, unknown>[]
    requirements: Record<string, unknown>
    [key:string]:unknown
  }
  candidates:unknown[]
  policy_snapshot_id:string|null
  coverage_note:string|null
  review:boolean
}
export declare function lookup(board:string):Promise<PolicyLookup>
export declare function parseLookup(response:unknown):PolicyLookup
export declare function planExport(record: PolicyLookup["record"], boardId: string,
  draft: {onImage: boolean; original: boolean}): {
    route: 'review'|'fix'|'check_listing'
    reasons: string[]
    steps: string[]
  }
