/**
 * @Standalone: class only
 *   Import class into graph without any dependency
 * 
 * @DependsOn('class1', 'class2', ...): class only
 *   Import class into graph requiring specified dependencies
 * 
 * @Describe('line1', 'line2', ...): class only
 *   Add metadata description. Used in graphs
 * 
 * @Track: properties/methods only
 *   Import property/method into graph. Private modifier is supported via hashtag prefix (#)
 * 
 * 
 * Functions:
 * useContext(id: string):
 *   creates class container to resolve dependencies. You can use it everywhere as context caches
 * 
 * initialize(): 
 *   resolve dependencies and initialize classes
 * 
 * buildFlowchart():
 *   resolve dependencies and build mermaid flowchart graph
 * 
 * buildClassDiagram:
 *   resolve dependencies and build mermaid class diagram. Protected modifier is not supported (no data at the runtime)
 * 
 * 
 * Example usage:
 * import { useContext, Describe, Track } from "..."
 * const { Standalone, DependsOn, ...context } = useContext('my-context')
 * 
 * @Standalone
 * @Describe("Root class")
 * class Base {
 *     @Track readonly property = 1
 *     @Track #hiddenProperty = 2
 *     @Track calc(a: number, b: number) { return a+b }
 * }
 * 
 * @DependsOn('Base')
 * class Child {
 *     //...
 * }
 * 
 * context.initialize()
 */
import { useContext } from "./context"

export default useContext
export * from "./context"
export * from "./types"
export { Track, Describe } from "./decorators"
