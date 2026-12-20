Legend:
- `[G]` (global) - non contextual functions, can be imported directly from package
- `[L]` (local) - contextual functions, can be imported only from `useContext` (see below)
- `[C]` (class) - decorator can be applied to class only
- `[M]` (method) - decorator can be applied to method only
- `[P]` (property) - decorator can be applied to property only

Example: `[GM]` - non contextual decorator that can be applied to methods only

---

Package contents:
- `[G] useContext(contextName?: string)` - create or reuse existing class dependency container. `GLOBAL` context by default. Returns contextual decorators and functions
- `[LC] @Standalone` - import class into dependency graph with no dependencies. By default class will be initialized via its constructor (see `@Static`/`@StaticInitializer`)
- `[LC] @DependsOn(...modules: string[])` - import class into dependency graph with specified dependecies. Must be at least 1 dependency. Cannot be used together with `@Standalone`
- `[L] initialize(onInit: (className: string, data: unknown) => void): Promise<Record<string, unknown>>` - resolve dependecies and initialize them. Optional callback will be invoked per each initialized class. Returns initialized classes
- `[L] buildFlowchart(): string` - construct mermaid class dependency flowchart
- `[L] buildClassDiagram(): string` - construct mermaid class dependency diagram. Only public and private modifiers are supported. Will use `#` to mark method/property as private. Public will be used otherwise
- `[GC] @Static` - do not initialize class via constructor and store class itself as result
- `[GM] @StaticInitializer`, `[GM] @StaticInitializer(useResult?: boolean)` - instead of using constructor - use specified static method to initialize class (for example you need async initilization). By default it does not store initializer result - class/class instance will be used depending on used decorators
- `[GC] @Describe(...lines: string[])` - make description for class diagram
- `[GMP] @Track` - make method/property visible for class diagram generator
