/*
 * Copyright (c) 1996-2016 Software AG,
 *
 * Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA,
 * and/or its subsidiaries and/or its affiliates and/or their licensors.
 * Use, reproduction, transfer, publication or disclosure is prohibited
 * except as specifically provided for in your License Agreement with
 * Software AG.
 */
var OfflineRESTWrapperService = Classes.extend({
	//MBC Forced Offline Config
	MBC_FORCED_OFFLINE_config : {"status" : 503, "response":"MBC_FORCED_OFFLINE_ENABLED"},
	
	lookupCache : function(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig) {
		_offlineDataService = this.offlineDataService;
		var oPromise = new Promise(function(resolve, reject){
			//Reset Flags
		    URLobj["cacheFound"] = false;
			URLobj["fetchDataFromServer"] = true;
				
			if (URLobj &&
				URLobj.caching && URLobj.method === "GET" &&
				URLobj.caching.strategy && URLobj.caching.strategy != "NetworkFirst") {
				
				if (scope && scope.offlineDB) {
	
					var offline_store_name = _offlineDataService.
							generateOfflineStoreName(scope.offlineDB.name, URLobj.caching.name); 
					var cachedResponsePromise = _offlineDataService.processRead(scope.offlineDB, 
							offline_store_name, URLobj,parameters,data)
							.then(function(cachedResponse){
								if (URLobj.caching.strategy === "CacheOnly") {
									URLobj["cacheFound"] = true;
									URLobj["fetchDataFromServer"] = false;
									scope.$evalAsync(successCallback(cachedResponse, "CACHE", null, null,scope,gadgetConfig));							
								}
								else if (URLobj.caching.strategy === "CacheFirst") {
									//No need to set "cacheFound" flag as we need to update the cache with response from server
									scope.$evalAsync(successCallback(cachedResponse, "CACHE", null, null,scope,gadgetConfig));
								}
								resolve();
							})
							.catch(function(error){
								var errMessage = "NULL";
								if (error) {
									errMessage = error.message;
								}
								
								console.log("Cache NotFound, Error : " + errMessage + ", DB: " + scope.offlineDB.name);
								resolve();
							});
					
				} else {
					console.log("Offline DB not initialized : " + URLobj.url);
					resolve();
				}
				
			} //if
			else {
				resolve();
			}
		}); //promise
		
		return oPromise;
	},
	
	onSuccess : function(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig, response) {
		//If cache configured and Offline DB instantiated, cache all the data
	    if (URLobj && URLobj.caching && scope && scope.offlineDB) {
	    	var offline_store_name = this.offlineDataService.
			generateOfflineStoreName(scope.offlineDB.name, URLobj.caching.name);
	    	
	    	switch (URLobj.method) {
	    		case 'GET':
	    			if (!URLobj.cacheFound) {
	    				this.offlineDataService
						   .processInsert(scope.offlineDB, offline_store_name, 
										  URLobj,parameters,data, response);
					}
	    		break;	
	    		case 'PUT':
	    			this.offlineDataService
				    .processUpdate(scope.offlineDB, offline_store_name, 
				    		       URLobj,parameters,data, false);
	    		break;
	    			
	    	} //Switch
	       
	    }
	},
	
	onError : function(URLobj,successCallback,errorCallback,parameters,data,scope, pathParams, gadgetConfig, status, response) {
		if (URLobj && URLobj.caching 
				&& scope && scope.offlineDB) {
				
				if (!navigator.onLine || 
					(status && status === this.MBC_FORCED_OFFLINE_config.status 
					&& response && response === this.MBC_FORCED_OFFLINE_config.response)) {
						var offline_store_name = this.offlineDataService.
						generateOfflineStoreName(scope.offlineDB.name, URLobj.caching.name); 
						
						switch (URLobj.method) {
							case 'GET':
								if (URLobj.caching.strategy != "CacheOnly" && URLobj.caching.strategy != "CacheFirst") {
									var cachedResponsePromise = this.offlineDataService.processRead(scope.offlineDB, 
									offline_store_name, URLobj,parameters,data);
							
									cachedResponsePromise
									.then(function(cachedResponse) {
											successCallback(cachedResponse, "CACHE", null, null,scope,widgetConfig);								
									})
									.catch(function(error){
										console.log("Cache NotFound, Error : " + error.message + ", DB: " + scope.offlineDB.name);
									});
								}
							break;	
							case 'PUT':
								this.offlineDataService
								.processUpdate(scope.offlineDB, offline_store_name, URLobj,parameters,data, true);
							break;
								
						} //Switch
					}//if Offline
				
		    }
	}

});

/**
 * OfflineWrapper Service
 * */
(function (){
	var OfflineRESTWrapperServiceProvider = Classes.extend({
		instance: new OfflineRESTWrapperService(),
		$get: ['OfflineDataServiceProvider',function (oOfflineDataService){
			this.instance.offlineDataService = oOfflineDataService;
	        return this.instance;
	    }]
	});
	
	angular.module('BC.OfflineRESTWrapperService',[])
		.provider('OfflineRESTWrapperServiceProvider',OfflineRESTWrapperServiceProvider);
}());