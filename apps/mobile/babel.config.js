const SOURCE_NAME = "T3 Code";

// Source text names the product "T3 Code", and that English text keys every translation, so a
// build with its own name (T3CODE_APP_NAME) swaps it in here instead of in the source. A swapped
// sentence no longer matches its catalog key and renders in English in every language. Metro
// keeps transformed files, so clear its cache after changing the name.
function productNamePlugin(productName) {
  const swap = (text) => text.replaceAll(SOURCE_NAME, productName);
  return {
    name: "t3code-product-name",
    visitor: {
      StringLiteral(path) {
        if (!path.node.value.includes(SOURCE_NAME)) return;
        path.node.value = swap(path.node.value);
        delete path.node.extra;
      },
      JSXText(path) {
        if (!path.node.value.includes(SOURCE_NAME)) return;
        path.node.value = swap(path.node.value);
        delete path.node.extra;
      },
      TemplateElement(path) {
        const { value } = path.node;
        if (!value.raw.includes(SOURCE_NAME)) return;
        path.node.value = { raw: swap(value.raw), cooked: swap(value.cooked ?? value.raw) };
      },
    },
  };
}

module.exports = function (api) {
  const productName = process.env.T3CODE_APP_NAME?.trim() || SOURCE_NAME;
  api.cache(() => productName);
  return {
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true }]],
    plugins: productName === SOURCE_NAME ? [] : [productNamePlugin(productName)],
  };
};
