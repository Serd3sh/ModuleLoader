export type InitCallback = (className: string, object: unknown) => void

export type NoParamsDecorator = (ctor: any, ctx: ClassDecoratorContext) => void

export type Context = {
	Standalone: NoParamsDecorator,
	DependsOn(...modules: string[]): NoParamsDecorator,
	Static: NoParamsDecorator,
	Dynamic: NoParamsDecorator,

	initialize(onInit?: InitCallback): Record<string, unknown>,
	buildFlowchart(): string,
	buildClassDiagram(): string
}

