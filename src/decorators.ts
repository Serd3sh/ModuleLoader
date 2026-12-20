import { type Context, type Metadata, Role } from './types';
import { debug } from './logger';

function requireMetadata<T extends DecoratorContext>(ctx: T): Metadata {
	if (!ctx.metadata) throw new Error("Unable to use decorators: metadata is not available")
	return ctx.metadata
}

export const Standalone: Context["Standalone"] = function(context, ctor, ctx) {
	const meta = requireMetadata(ctx)
	
	if (meta.role == Role.Dependant)
		throw new Error("Conflict: Standalone and DependsOn are used together")

	debug(`marking ${ctx.name} as standalone`)
	meta.role = Role.Standalone
	context.modules.push({obj: ctor, deps: new Set()})
	context.relation.push({obj: ctor, deps: new Set()})
}

export const DependsOn: Context["DependsOn"] = function(context, ...modules) {
	return function(ctor, ctx) {
		const meta = requireMetadata(ctx)

		if (meta.role == Role.Standalone)
			throw new Error("Conflict: Standalone and DependsOn used together")
		meta.role = Role.Dependant
		
		debug(`marking ${ctx.name} as dependant`)
		let entry = context.modules.find(mod => mod.obj == ctor)
		let relationEntry = context.relation.find(mod => mod.obj == ctor)
		if (!entry) {
			entry = {obj: ctor, deps: new Set()}
			relationEntry = {obj: ctor, deps: new Set()}
			context.modules.push(entry)
			context.relation.push(relationEntry)
		}
		modules.forEach((v) => {entry.deps.add(v); relationEntry?.deps.add(v)})

	}
}

export const Static = function(target: any, context: ClassDecoratorContext) {
	const meta = requireMetadata(context)
	debug(`marking ${context.name} as standalone`)
	meta.static = {
		...meta.static,
		class: true
	}
}

function staticInitBody(useResult: boolean, target: any, context: ClassMethodDecoratorContext) {
	const meta = requireMetadata(context)
	if (!context.static) throw new Error("StaticInitializer must be static method")

	meta.static = {
		...meta.static,
		initMethod: context.name,
		useStaticInitResult: useResult
	}
}

export function StaticInitializer(useResult?: boolean): (target: any, context: ClassMethodDecoratorContext) => void;
export function StaticInitializer(target: any, context: ClassMethodDecoratorContext): void;
export function StaticInitializer(
  targetOrUseResult: any,
  context?: ClassMethodDecoratorContext
): void | ((target: any, context: ClassMethodDecoratorContext) => void) {
  if (typeof targetOrUseResult === "boolean" || targetOrUseResult === undefined) {
    return staticInitBody.bind(null, targetOrUseResult ?? false);
  }
  staticInitBody(false, targetOrUseResult, context!);
}

export function Describe(...lines: string[]) {
	const desc = lines.join('\n')
	return function(_target: any, context: DecoratorContext) {
		const meta = requireMetadata(context)
		if (context.kind == 'class') {
			meta.description = desc
			return
		}
	}
}

export function Track(target: any, context: ClassAccessorDecoratorContext | ClassFieldDecoratorContext | ClassMethodDecoratorContext) {
	const meta = requireMetadata(context)
	if (typeof context.name == 'symbol') return
	if (context.kind as any == "class") 
		throw new Error("Classes are trackable via @Standalone or @DependsOn. To describe use @Describe instead")
	meta.properties ??= {}
	meta.properties[context.name] = {
		visible: !context.private,
		...typeof target == "function" ? { args: String(target).match(/^.+?\((.+)\)/)?.[1].split(',').map(arg => arg.trim()) ?? [] } : {}
	}
}