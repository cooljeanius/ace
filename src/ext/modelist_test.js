"use strict";

var assert = require("../test/assertions");
var modelist = require("./modelist");
var RezMode = require("../mode/rez").Mode;

module.exports = {
    "test: detects Rez declarations in R files": function() {
        ["resource", "data", "type"].forEach(function(keyword) {
            var content = keyword + " 'STR#' (128, \"Example\")\r\n{\n};";
            assert.equal("rez", modelist.getModeForPath("folder/example.R", content).name);
        });
        assert.equal("rez", modelist.getModeForPath("example.r", "#include <Carbon/Carbon.r>").name);
        assert.equal("rez", modelist.getModeForPath("example.r", '#include "Types.r"').name);
        assert.equal("rez", modelist.getModeForPath("example.r", "\n type 'MENU'\n{").name);
    },

    "test: preserves filename-only and unrelated detection": function() {
        assert.equal("r", modelist.getModeForPath("example.r").name);
        assert.equal("r", modelist.getModeForPath("example.r", "x <- 1\n# comment").name);
        assert.equal("r", modelist.getModeForPath("example.r", "resource <- 'STR#'").name);
        assert.equal("r", modelist.getModeForPath("example.r", '#include "other.r"').name);
        assert.equal("javascript", modelist.getModeForPath("example.js", "resource 'STR#' {").name);
        assert.equal("text", modelist.getModeForPath("example", "resource 'STR#' {").name);
    },

    "test: Rez mode highlights basic resource syntax": function() {
        var mode = new RezMode();
        var tokens = mode.getTokenizer().getLineTokens("resource 'STR#' (128) {", "start").tokens;
        assert.equal("ace/mode/rez", mode.$id);
        assert.equal("keyword", tokens[0].type);
        assert.equal("string", tokens[2].type);
        assert.equal("'STR#'", tokens[2].value);
    }
};

require("../test/run")(module);
