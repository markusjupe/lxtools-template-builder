/*
 * F5 BIG-IP FAST (AS3) | Visual Template Builder - iControl LX worker (v1.0.0)
 * Authored by Markus Jupe - for lab / debug use only
 *
 * Endpoint: /mgmt/shared/FAST-AS3-Visual-Template-Builder-Workbench-LX
 *   GET    -> package info and Applications LX registration status
 *   DELETE -> removes the Applications LX entry (run before UNINSTALL)
 *
 * On start the worker registers an iApps LX block so the builder appears under
 * iApps > Application Services > Applications LX. The block uses the noop
 * configuration processor and only links to the presentation page.
 *
 * The worker does NOT read or change FAST templates, iApps, AS3 declarations or any
 * other configuration. The builder works on files in the browser; it does not deploy
 * anything to the device.
 */
"use strict";

var VERSION = "1.0.0";
var BLOCK_NAME = "FAST (AS3) - Visual Template Builder - Workbench (LX)";
var PRESENTATION = "https://localhost/iapps/FAST-AS3-Visual-Template-Builder-Workbench-LX/index.html";
var NOOP_PROCESSOR = "https://localhost/mgmt/shared/iapp/processors/noop";

function FastTemplateBuilderWorker() {
    this.state = { blockId: null, blockError: null };
}

FastTemplateBuilderWorker.prototype.WORKER_URI_PATH = "shared/FAST-AS3-Visual-Template-Builder-Workbench-LX";
// Public, as in irule-editor-ng-workbench-lx. With isPublic = false, restjavad returned 404
// for authenticated requests on BIG-IP 21.1.0.4. The worker only reports status and removes
// its own Applications LX entry; it does not read or change configuration.
FastTemplateBuilderWorker.prototype.isPublic = true;

/* ---------------------------- helpers ---------------------------- */
FastTemplateBuilderWorker.prototype.blocksUri = function (suffix) {
    var p = "/shared/iapp/blocks" + (suffix || "");
    if (this.restHelper && typeof this.restHelper.makeRestjavadUri === "function") {
        return this.restHelper.makeRestjavadUri(p);
    }
    return require("url").parse("http://localhost:8100/mgmt" + p);
};

FastTemplateBuilderWorker.prototype.op = function (uri, body) {
    var o = this.restOperationFactory.createRestOperationInstance().setUri(uri);
    if (typeof o.setIsSetBasicAuthHeader === "function") { o.setIsSetBasicAuthHeader(true); }
    if (typeof o.setIdentifiedDeviceRequest === "function") { o.setIdentifiedDeviceRequest(true); }
    if (typeof o.setReferer === "function" && this.getUri) { o.setReferer(this.getUri().href); }
    if (body !== undefined) { o.setContentType("application/json").setBody(body); }
    return o;
};

FastTemplateBuilderWorker.prototype.findBlocks = function () {
    return this.restRequestSender.sendGet(this.op(this.blocksUri())).then(function (resp) {
        var b = resp.getBody() || {};
        return (b.items || []).filter(function (i) { return i.name === BLOCK_NAME; });
    });
};

FastTemplateBuilderWorker.prototype.registerBlock = function () {
    var self = this;
    return this.findBlocks().then(function (found) {
        if (found.length) {
            self.state.blockId = found[0].id;
            self.logger.info("[FAST-AS3-Visual-Template-Builder-Workbench-LX] Applications LX entry exists: " + found[0].id);
            return null;
        }
        var block = {
            name: BLOCK_NAME,
            state: "BOUND",
            configurationProcessorReference: { link: NOOP_PROCESSOR },
            presentationHtmlReference: { link: PRESENTATION },
            inputProperties: [],
            dataProperties: []
        };
        return self.restRequestSender.sendPost(self.op(self.blocksUri(), block)).then(function (resp) {
            var b = resp.getBody() || {};
            self.state.blockId = b.id || null;
            self.logger.info("[FAST-AS3-Visual-Template-Builder-Workbench-LX] Applications LX entry registered: " + self.state.blockId);
        });
    }).then(null, function (err) {
        self.state.blockError = String(err && err.message ? err.message : err);
        self.logger.warning("[FAST-AS3-Visual-Template-Builder-Workbench-LX] could not register Applications LX entry: " + self.state.blockError);
    });
};

/* --------------------------- lifecycle --------------------------- */
FastTemplateBuilderWorker.prototype.onStart = function (success) {
    this.logger.info("[FAST-AS3-Visual-Template-Builder-Workbench-LX] worker started, version " + VERSION);
    success();
};

FastTemplateBuilderWorker.prototype.onStartCompleted = function (success) {
    var self = this;
    // give restjavad a moment after restnoded start, then register (non-blocking)
    setTimeout(function () { self.registerBlock(); }, 5000);
    success();
};

/* ---------------------------- handlers --------------------------- */
FastTemplateBuilderWorker.prototype.onGet = function (restOperation) {
    restOperation.setBody({
        name: "FAST-AS3-Visual-Template-Builder-Workbench-LX",
        version: VERSION,
        applicationsLx: { blockId: this.state.blockId, error: this.state.blockError }
    });
    this.completeRestOperation(restOperation);
};

FastTemplateBuilderWorker.prototype.onDelete = function (restOperation) {
    var self = this;
    this.findBlocks().then(function (found) {
        var chain = Promise.resolve();
        found.forEach(function (b) {
            chain = chain.then(function () {
                return self.restRequestSender.sendDelete(self.op(self.blocksUri("/" + b.id)));
            });
        });
        return chain.then(function () { return found.length; });
    }).then(function (n) {
        self.state.blockId = null;
        self.logger.info("[FAST-AS3-Visual-Template-Builder-Workbench-LX] removed " + n + " Applications LX entr(y/ies)");
        restOperation.setBody({ code: 200, removed: n });
        self.completeRestOperation(restOperation);
    }, function (err) {
        restOperation.setStatusCode(500);
        restOperation.setBody({ code: 500, message: String(err && err.message ? err.message : err) });
        self.completeRestOperation(restOperation);
    });
};

module.exports = FastTemplateBuilderWorker;
