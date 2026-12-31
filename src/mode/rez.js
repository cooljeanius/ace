"use strict";

var oop = require("../lib/oop");
var CMode = require("./c_cpp").Mode;
var CHighlightRules = require("./c_cpp_highlight_rules").c_cppHighlightRules;

var RezHighlightRules = function() {
    CHighlightRules.call(this);
    this.$rules.start.unshift(
        {token: "keyword", regex: "\\b(?:resource|data|type)\\b"},
        {token: "string", regex: "'[^'\\r\\n]{4}'"}
    );
};
oop.inherits(RezHighlightRules, CHighlightRules);

var Mode = function() {
    CMode.call(this);
    this.HighlightRules = RezHighlightRules;
};
oop.inherits(Mode, CMode);

(function() {
    this.$id = "ace/mode/rez";
    this.snippetFileId = null;
}).call(Mode.prototype);

exports.Mode = Mode;
