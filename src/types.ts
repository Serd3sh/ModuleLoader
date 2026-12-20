export const MetaSymbol = (Symbol as SymbolConstructor & { metadata: symbol | undefined }).metadata ??= Symbol('Symbol.metadata')

export enum Role { 
	Standalone, Dependant 
}

export type NoParamsContextDecorator = (context: ContextStore, ctor: any, ctx: ClassDecoratorContext) => void
export type InitCallback = (className: string, object: unknown) => void
export type NoParamsDecorator = (ctor: any, ctx: ClassDecoratorContext) => void

export type Metadata = {
	role?: Role,
	description?: string,
	static?: {
		initMethod?: string | symbol,
		class?: boolean,
		useStaticInitResult?: boolean
	},
	properties?: Record<string, { 
		visible: boolean, 
		args?: string[],
		description?: string 
	}>
}

export interface BaseModule {
	new (): any
	[MetaSymbol]?: Metadata
}

export type Context = {
	Standalone: NoParamsContextDecorator,
	DependsOn(context: ContextStore, ...modules: string[]): NoParamsDecorator,
	Static: NoParamsContextDecorator,

	initialize(context: ContextStore, onInit?: InitCallback): Promise<Record<string, unknown>>,
	buildFlowchart(context: ContextStore): string,
	buildClassDiagram(context: ContextStore): string
}

export type PublicContext = {
	Standalone: NoParamsDecorator,
	DependsOn(...modules: string[]): NoParamsDecorator,
	Static: NoParamsDecorator,

	initialize(onInit?: InitCallback): Promise<Record<string, unknown>>,
	buildFlowchart(): string,
	buildClassDiagram(): string
}

export type ContextStore = {
	context: Context,
	modules: Array<{obj: BaseModule, deps: Set<string>}>,
	relation: Array<{obj: BaseModule, deps: Set<string>}>
}