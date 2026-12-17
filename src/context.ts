import { DependsOn, Dynamic, Standalone, Static } from "./decorators"
import { initialize, buildFlowchart, buildClassDiagram } from "./contextMethods"
import type { Context } from "./types"
import type { ContextStore, Context as InternalContext } from "./typesInternal"

const contexts: Record<string, ContextStore> = {}
const EXTERNAL_METHODS = [ 
	Standalone, DependsOn, Static, Dynamic,
	initialize, buildFlowchart, buildClassDiagram 
]

export function useContext(name: string = "GLOBAL") {
	let contextStore: ContextStore | undefined = contexts[name]

	if (!contextStore) {
		contextStore = contexts[name] = {
			context: {} as InternalContext, 
			modules: [], 
			relation: []
		}

		contexts[name].context = Object.fromEntries(
			[ ...EXTERNAL_METHODS ].map((method: any) => [ method.name, method.bind(undefined, contexts[name]) ])
		) as any as InternalContext
	}

	return contextStore.context as any as Context
}