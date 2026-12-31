"use strict";

var assert = require("assert");
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var html = fs.readFileSync(path.join(__dirname, "dom.html"), "utf8");
var scriptStart = html.indexOf('<script type="text/javascript" charset="utf-8">');
assert.notStrictEqual(scriptStart, -1);
scriptStart = html.indexOf(">", scriptStart) + 1;
var scriptEnd = html.indexOf("</script>", scriptStart);
assert.notStrictEqual(scriptEnd, -1);
var script = html.slice(scriptStart, scriptEnd);
var names = [
    "innerHTML", "domNewNodes", "domCloneNode", "domReuseNodes",
    "domReuseNodesWithFragment", "domWithFragment",
    "domdomReuseNodes_allowTextNodes", "domdomReuseNodes_AllWrapped"
];

function Element(name) {
    this.name = name;
    this.childNodes = [];
    this.innerHTML = "";
}
Object.defineProperties(Element.prototype, {
    firstChild: { get: function() { return this.childNodes[0]; } },
    lastChild: { get: function() { return this.childNodes[this.childNodes.length - 1]; } }
});
Element.prototype.appendChild = function(child) {
    if (child.name === "#fragment") {
        while (child.childNodes.length)
            this.appendChild(child.childNodes[0]);
    } else {
        if (child.parentNode)
            child.parentNode.removeChild(child);
        this.childNodes.push(child);
        child.parentNode = this;
    }
    return child;
};
Element.prototype.removeChild = function(child) {
    var index = this.childNodes.indexOf(child);
    assert.notStrictEqual(index, -1);
    this.childNodes.splice(index, 1);
    child.parentNode = null;
};
Element.prototype.cloneNode = function() { return new Element(this.name); };

function load(search) {
    var root = new Element("pre");
    var frames = [];
    var context = {
        document: {
            getElementById: function() { return root; },
            createElement: function(name) { return new Element(name); },
            createTextNode: function(value) { return { nodeValue: value }; },
            createDocumentFragment: function() { return new Element("#fragment"); }
        },
        location: { search: search },
        localStorage: {},
        performance: { now: function() { return 0; } },
        requestAnimationFrame: function(callback) { frames.push(callback); },
        console: console
    };
    context.window = context;
    vm.runInNewContext(script, context);
    return { context: context, root: root, frames: frames };
}

names.forEach(function(name) {
    var result = load("?test=" + name);
    assert.strictEqual(result.frames.length, 1, name + " should start rendering");
    result.frames.shift()();
    assert.strictEqual(result.frames.length, 1, name + " should continue rendering");
});

["", "?test=unknown", "?test=toString", "?test=constructor", "?test=__proto__"].forEach(function(search) {
    var result = load(search);
    assert.strictEqual(result.root.innerHTML, "Unsupported test method.");
    assert.strictEqual(result.frames.length, 0);
});

var result = load("");
assert.deepStrictEqual(Array.from(result.context.tests.keys()), names);
result.context.showResults();
names.forEach(function(name) {
    assert.ok(result.root.innerHTML.includes("?test=" + name + "'"), name + " should be listed");
});

result = load("?test=innerHTML");
while (result.frames.length)
    result.frames.shift()();
assert.strictEqual(result.context.localStorage.m_innerHTML, 0);
assert.ok(result.root.innerHTML.includes("?test=innerHTML'"));

console.log("DOM benchmark dispatch tests passed.");
