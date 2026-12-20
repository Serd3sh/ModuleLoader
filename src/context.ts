import { DependsOn, Standalone } from "./decorators"
import { initialize, buildFlowchart, buildClassDiagram } from "./contextMethods"
import type { Context, ContextStore, PublicContext } from "./types"

const contexts: Record<string, ContextStore> = {}
const EXTERNAL_METHODS = [ 
	Standalone, DependsOn,
	initialize, buildFlowchart, buildClassDiagram 
]

export function useContext(name: string = "GLOBAL") {
	let contextStore: ContextStore | undefined = contexts[name]

	if (!contextStore) {
		contextStore = contexts[name] = {
			context: {} as Context, 
			modules: [], 
			relation: []
		}

		contexts[name].context = Object.fromEntries(
			[ ...EXTERNAL_METHODS ].map((method: any) => [ method.name, method.bind(undefined, contexts[name]) ])
		) as any as Context
	}

	return contextStore.context as any as PublicContext
}