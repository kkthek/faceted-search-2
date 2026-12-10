import {jsonArrayMember, jsonMember, jsonObject} from "typedjson";

@jsonObject({onDeserialized: 'setParent'})
export class CategoryNode {
    @jsonMember(String)
    category: string;

    @jsonMember(String)
    displayTitle: string | null;

    @jsonArrayMember(() => CategoryNode)
    children: CategoryNode[];

    parent: CategoryNode | null;

    constructor(category: string, children: CategoryNode[], displayTitle: string|null = null) {
        this.category = category;
        this.children = children;
        this.displayTitle = displayTitle;
        this.parent = null;
        this.setParent();
    }

    getItemId() {
        return this.category + this.parent?.category;
    }

    hasChildren() {
        return this.children.length > 0;
    }

    filterForText(substring: string): CategoryNode {
        if (substring.trim() === '') return this;
        const allMatchingNodes = this.filterNodes_((c) => c.containsSubstring(substring), this);
        if (allMatchingNodes.length === 0) return this.createRootNode();
        const allCategoriesOnPath = this.getCategoriesOnPathToRoot(allMatchingNodes);
        return this.copyTree_((c) => allCategoriesOnPath.includes(c.category), this)
            ?.setParentsRecursively_() ?? this.createRootNode();
    }

    filterForCategories(categories: string[]): CategoryNode {
        if (categories.length === 0) return this.createRootNode();
        const allMatchingNodes = this.filterNodes_((c) => categories.includes(c.category), this);
        if (allMatchingNodes.length === 0) return this.createRootNode();
        const allCategoriesOnPath = this.getCategoriesOnPathToRoot(allMatchingNodes);
        return this.copyTree_((c) => allCategoriesOnPath.includes(c.category), this)
            ?.setParentsRecursively_() ?? this.createRootNode();
    }

    getNodeItemIds(node: CategoryNode = this): string[] {
        const found = node.children.map(child => child.category + child.parent?.category)
            .concat(node.parent ? node.category + node.parent.category : node.category);
        node.children.forEach(node => found.push(...this.getNodeItemIds(node)));
        return found;
    }

    private setParentsRecursively_(node: CategoryNode | null = null): CategoryNode {
        if (node === null) node = this;
        node.children.forEach(child => {
            child.parent = node;
            this.setParentsRecursively_(child);
        });
        return node;
    }

    private containsSubstring(substring: string) {
        const parts = substring.split(/\s+/);
        return parts.every(part => this.category.toLowerCase().includes(part.toLowerCase())
            || (this.displayTitle && this.displayTitle.toLowerCase().includes(part.toLowerCase())));
    }

    private createRootNode() {
        return new CategoryNode("__ROOT__", []);
    }

    private getCategoriesOnPathToRoot(allMatchingNodes: CategoryNode[]) {
        const allCategoriesOnPath: any = {};
        allMatchingNodes.forEach(node => {
            let n : CategoryNode|null = node;
            do {
                allCategoriesOnPath[n.category] = true;
                n = n?.parent ?? null;
            } while (n !== null)
        });
        return Object.keys(allCategoriesOnPath);
    }

    private copyTree_(predicate: (node: CategoryNode) => boolean, node: CategoryNode): CategoryNode|null {
        if (!predicate(node)) return null;
        const newNode = new CategoryNode(node.category, [], node.displayTitle);
        node.children
            .filter(child => predicate(child))
            .forEach(child => {
                const c = this.copyTree_(predicate, child);
                if (c !== null) {
                    newNode.children.push(c);
                }
            });
        return newNode;
    }

    private filterNodes_(predicate: (child: CategoryNode) => boolean, node: CategoryNode) {
        const found = node.children.filter(child => predicate(child));
        node.children.forEach(node => found.push(...this.filterNodes_(predicate, node)));
        return found;
    }

    protected setParent(): CategoryNode {
        if (!this.children) return this;
        this.children.forEach(child => {
            child.parent = this;
        });
        return this;
    }
}