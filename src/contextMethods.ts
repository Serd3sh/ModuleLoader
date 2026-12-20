import { type Context, MetaSymbol, Role } from "./types"

const UNSET_RESULT = Symbol("module-loader.internal.unset-result")

export const initialize: Context["initialize"] = async function(context, onInit) {
	const stack: string[] = []
	const initialized: Record<string, unknown> = {}
	let targetIdx = 0
	let i = 0

	while (context.modules.length > 0) {
		if (++i == 1000) throw new Error("loop")

		const current = context.modules[targetIdx].obj.name
		const meta = context.modules[targetIdx].obj[MetaSymbol]
		if (stack.some(dep => dep == current)) {
			throw new Error(`Dependency loop detected with "${current}" object. Stack: [${stack.join(', ')}]`)
		}

		if (context.modules[targetIdx].deps.size > 0) {
			const nextDep = context.modules[targetIdx].deps.values().next().value
			targetIdx = context.modules.findIndex(dep => dep.obj.name == nextDep)
			if (targetIdx == -1)
				throw new Error(`${current}: Dependency "${nextDep}" not found`)
			stack.push(current)
			continue
		}

		initialized[current] = UNSET_RESULT

		if (meta?.static?.initMethod) {
			// @ts-ignore
			const initResult = await context.modules[targetIdx].obj[meta.static.initMethod]()
			if (meta.static.useStaticInitResult)
				initialized[current] = initResult 
		}

		if (initialized[current] === UNSET_RESULT) {
			initialized[current] = meta?.static?.class 
				? context.modules[targetIdx].obj 
				: new context.modules[targetIdx].obj()
		}

		onInit?.(current, initialized[current])

		for (const mod of context.modules)
			mod.deps.delete(current)
		context.modules.splice(targetIdx, 1)
		targetIdx = 0
		stack.splice(0)
	}
	return initialized
}

export const buildFlowchart: Context["buildFlowchart"] = function(context) {
	const src: [number, string][] = [
		[0, 'flowchart TD']
	]
	const standalones = new Set<string>()
	const standalonesInUse = new Set<string>()

	for (const mod of context.relation) {
		const modName = mod.obj.name

		if (mod.deps.size == 0 && !standalonesInUse.has(modName)) 
			standalones.add(modName)

		for (const dep of mod.deps.values()) {
			src.push([1, `${dep} --> ${modName}`])

			if (context.relation.find(v => v.obj.name == dep)!.obj[MetaSymbol]?.role == Role.Standalone) {
				standalonesInUse.add(dep)
				standalones.delete(dep)
			}
		}
	}

	if (standalones.size) {
		src.push([1, 'subgraph standalone[No dependencies]'])
		standalones.forEach(v => src.push([2, v]))
		src.push([1, 'end'])
	}

	return src.map(v => `${' '.repeat(v[0]*4)}${v[1]}`).join('\n')
}

export const buildClassDiagram: Context["buildClassDiagram"] = function(context) {
	const src: [number, string][] = [
		[0, 'classDiagram']
	]
	for (const mod of context.relation) {
		const modName = mod.obj.name
		const meta = mod.obj[MetaSymbol]
		if (!meta) continue

		for (const dep of mod.deps.values()) {
			src.push([1, `${dep} --> ${modName}`])
		}

		const props = Object.entries(meta.properties ?? {})
		if (props.length == 0) {
			src.push([1, `class ${modName}`])
			continue
		}
		src.push([1, `class ${modName} {`])
		for (const [propName, meta] of props) {
			if (meta.args) {
				src.push([2, `${meta.visible ? '+' : '-'} ${propName.replace(/#/g, '')}(${meta.args.join(', ')})`])
			} else {
				src.push([2, `${meta.visible ? '+' : '-'} ${propName.replace(/#/g, '')}`])
			}
		}
		src.push([1, `}`])
		if (meta.description) {
			src.push([1, `note for ${modName} "${meta.description.replace(/"/g, '“').replace(/\n/g, '<br>')}"`])
		}
	}
	return src.map(v => `${' '.repeat(v[0]*4)}${v[1]}`).join('\n')
}