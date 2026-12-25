const useLocalAppium = process.env.USE_LOCAL_APPIUM !== "false";

exports.sharedConfig = {
  runner: "local",
  specs: ["./tests/specs/**/*.e2e.js"],
  maxInstances: 1,
  logLevel: "info",
  bail: 0,
  waitforTimeout: 20000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 2,
  framework: "mocha",
  mochaOpts: {
    ui: "bdd",
    timeout: 180000
  },
  reporters: [
    "spec",
    [
      "junit",
      {
        outputDir: "./reports/junit",
        outputFileFormat: function outputFileFormat(options) {
          return "result-" + options.cid + ".xml";
        }
      }
    ]
  ],
  services: useLocalAppium
    ? [
        [
          "appium",
          {
            command: "appium"
          }
        ]
      ]
    : []
};
