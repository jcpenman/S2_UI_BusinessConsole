/*
 * Copyright (c) 1996-2016 Software AG,
 *
 * Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA,
 * and/or its subsidiaries and/or its affiliates and/or their licensors.
 * Use, reproduction, transfer, publication or disclosure is prohibited
 * except as specifically provided for in your License Agreement with
 * Software AG.
 */
var ServiceWorkerConfig = Classes.extend({
	_debug : true,
	
	_MBC : false,
	
	_version: 1.0,
	
	enableDebug:function() {
		this._debug = true;
	},
	
	disableDebug:function() {
		this._debug = false;
	},
	
    isDebugEnabled:function() {
		return this._debug;
	},
	
	setRenderingInMBC:function() {
		this._MBC = true;
	},
	
	isRenderingInMBC:function() {
		return this._MBC;
	},
	
	version:function() {
		return this._version;
	}
});

/**
 * SeriveWorker/OfflineCache Config
 * */
(function (){
	var ServiceWorkerConfigProvider = Classes.extend({
		instance: new ServiceWorkerConfig(),
		$get: [function (){
	           return this.instance;
	    }]
	});

	angular.module('BC.ServiceWorkerConfig',[])
		.provider('ServiceWorkerConfigProvider',ServiceWorkerConfigProvider);
}());