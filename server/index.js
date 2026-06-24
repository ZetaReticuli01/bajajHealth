const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());



const USER_ID = "ashutoshkumar_01012006";
const EMAIL_ID =
  "ashutosh1131.be23@chitkarauniversity.edu.in";
const COLLEGE_ROLL_NUMBER = "2311981131";



function isValidEntry(edge) {
  const value = edge.trim();

  const pattern = /^[A-Z]->[A-Z]$/;

  return pattern.test(value);
}



function processData(data) {
  const invalidEntries = [];
  const duplicateEdges = [];

  const seenEdges = new Set();

  const validEdges = [];



  for (let item of data) {
    let edge = "";

    if (typeof item === "string") {
      edge = item.trim();
    } else {
      edge = String(item).trim();
    }

    if (!isValidEntry(edge)) {
      invalidEntries.push(item);
      continue;
    }

    if (seenEdges.has(edge)) {
      if (!duplicateEdges.includes(edge)) {
        duplicateEdges.push(edge);
      }

      continue;
    }

    seenEdges.add(edge);

    const parts = edge.split("->");

    const parent = parts[0];
    const child = parts[1];

    validEdges.push([parent, child]);
  }

 

  const childToParent = new Map();

  const childrenMap = new Map();

  const allNodes = new Set();

  for (let edge of validEdges) {
    const parent = edge[0];
    const child = edge[1];

    allNodes.add(parent);
    allNodes.add(child);

    if (!childrenMap.has(parent)) {
      childrenMap.set(parent, []);
    }

    if (!childrenMap.has(child)) {
      childrenMap.set(child, []);
    }

   

    if (childToParent.has(child)) {
      continue;
    }

    childToParent.set(child, parent);

    childrenMap.get(parent).push(child);
  }

 

  const unionParent = {};

  function find(node) {
    if (unionParent[node] === undefined) {
      unionParent[node] = node;
    }

    if (unionParent[node] !== node) {
      unionParent[node] = find(
        unionParent[node]
      );
    }

    return unionParent[node];
  }

  function union(a, b) {
    const rootA = find(a);
    const rootB = find(b);

    unionParent[rootA] = rootB;
  }

  for (let edge of validEdges) {
    const parent = edge[0];
    const child = edge[1];

    union(parent, child);
  }

 

  const components = new Map();

  for (let node of allNodes) {
    const root = find(node);

    if (!components.has(root)) {
      components.set(root, new Set());
    }

    components.get(root).add(node);
  }

  const hierarchies = [];

  

  for (let component of components.values()) {
    const nodes = [...component];

    const roots = [];

    for (let node of nodes) {
      if (!childToParent.has(node)) {
        roots.push(node);
      }
    }

   

    function hasCycle() {
      const visited = new Set();

      const recursionStack = new Set();

      function dfs(node) {
        visited.add(node);

        recursionStack.add(node);

        const children =
          childrenMap.get(node) || [];

        for (let child of children) {
          if (!visited.has(child)) {
            if (dfs(child)) {
              return true;
            }
          } else if (
            recursionStack.has(child)
          ) {
            return true;
          }
        }

        recursionStack.delete(node);

        return false;
      }

      for (let node of nodes) {
        if (!visited.has(node)) {
          if (dfs(node)) {
            return true;
          }
        }
      }

      return false;
    }

    const cycleExists = hasCycle();

    

    let rootNode = "";

    if (roots.length > 0) {
      roots.sort();

      rootNode = roots[0];
    } else {
      nodes.sort();

      rootNode = nodes[0];
    }

    

    if (cycleExists) {
      hierarchies.push({
        root: rootNode,
        tree: {},
        has_cycle: true,
      });

      continue;
    }

    

    function buildTree(node) {
      const tree = {};

      const children =
        childrenMap.get(node) || [];

      for (let child of children) {
        tree[child] = buildTree(child);
      }

      return tree;
    }

   

    function calculateDepth(node) {
      const children =
        childrenMap.get(node) || [];

      if (children.length === 0) {
        return 1;
      }

      let maxDepth = 0;

      for (let child of children) {
        maxDepth = Math.max(
          maxDepth,
          calculateDepth(child)
        );
      }

      return maxDepth + 1;
    }

    const tree = {
      [rootNode]: buildTree(rootNode),
    };

    const depth = calculateDepth(rootNode);

    hierarchies.push({
      root: rootNode,
      tree: tree,
      depth: depth,
    });
  }

  

  hierarchies.sort((a, b) => {
    return a.root.localeCompare(b.root);
  });

 

  const validTrees = [];

  const cycles = [];

  for (let hierarchy of hierarchies) {
    if (hierarchy.has_cycle) {
      cycles.push(hierarchy);
    } else {
      validTrees.push(hierarchy);
    }
  }

  const totalTrees = validTrees.length;

  const totalCycles = cycles.length;

  let largestTreeRoot = "";

  if (validTrees.length > 0) {
    validTrees.sort((a, b) => {
      if (b.depth !== a.depth) {
        return b.depth - a.depth;
      }

      return a.root.localeCompare(
        b.root
      );
    });

    largestTreeRoot =
      validTrees[0].root;
  }

  

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number:
      COLLEGE_ROLL_NUMBER,

    hierarchies: hierarchies,

    invalid_entries: invalidEntries,

    duplicate_edges: duplicateEdges,

    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root:
        largestTreeRoot,
    },
  };
}



app.post("/bfhl", (req, res) => {
  try {
    const data = req.body.data;

    if (!Array.isArray(data)) {
      return res.status(400).json({
        error:
          "`data` must be an array of strings.",
      });
    }

    const result = processData(data);

    res.status(200).json(result);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Internal Server Error",
    });
  }
});



app.get("/", (req, res) => {
  res.send(
    "BFHL API is running. Use POST /bfhl"
  );
});



const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});