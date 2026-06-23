// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var PollingService = Classes.extend({
	
	defaultPollingTime : 10000,
	
    pollingQueue : {},
	
    startPolling: function(pollId, url, pollingTime, callback,urlParam) {
        // Check to make sure poller doesn't already exist
        if (!this.pollingQueue[pollId]) {
            var poller = function(restClient) {
                //$http.get(url).then(callback);
            	//$http(url).success(callback);
            	this.rc = restClient;
            	this.rc.invoke(url,
    					function(response,status, headers, config) {
		            		callback(response,status, headers, config);
						}, 
						function(error) {
							
						},"",null,"",urlParam);
            };
            poller(this.restClient);
            poller.parameter1  = this.restClient;
            this.pollingQueue[pollId] = setInterval(poller, pollingTime || this.defaultPollingTime,this.restClient);
        }
    },

    stopPolling: function(pollId) {
        clearInterval(this.pollingQueue[pollId]);
        delete this.pollingQueue[pollId];
    }
});

/**
 * PollingService Provider
 * 
 */

(function() {

	var PollingServiceProvider = Classes.extend({

		instance : new PollingService(),
		/**
		 * Initialize and configure PollingService
		 * 
		 * @return PollingService
		 */
		$get : ['RestServiceProvider', function(restClient) {
			this.instance.restClient = restClient;
			return this.instance;
		} ]
	});

	angular.module('SBPM.PollingService', []).provider('PollingService',
			PollingServiceProvider);
}());
