/*
 * Copyright (c) 1996-2016 Software AG,
 *
 * Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA,
 * and/or its subsidiaries and/or its affiliates and/or their licensors.
 * Use, reproduction, transfer, publication or disclosure is prohibited
 * except as specifically provided for in your License Agreement with
 * Software AG.
 */
var OfflineDataService = Classes.extend({
	initOfflineStore:function(gadgetModuleName, URLS) {
		_offlineDataService = this;
		var oPromise = new Promise(function(resolve, reject){
			try {
				//Validate the URLS configured in controller.
				if (_offlineDataService.validateURLS(URLS)) {
					
					if (_offlineDataService.serviceWorkerConfig.isRenderingInMBC()){
						//Init Mobile Native Store
						Object.values(URLS).forEach(function(url) {
					    	 if (url.caching && url.method === "GET") {
					    		 var _offlineStoreName = _offlineDataService.generateOfflineStoreName(gadgetModuleName, url.caching.name);
					    		 
					    		 var callBack_OnError = function (mobileNativeError) {
								    						console.log(e);                               
								    			            reject("Couldn't open Offline DB Store : " + gadgetModuleName);    
								    					};
					    		 
					    		 _offlineDataService.nativeOfflineDataService
							       .initNativeStore(_offlineStoreName,
							    		   		    _offlineDataService.serviceWorkerConfig.version(),
										    		callBack_OnError);
					    		 
					    	 }
					    });
						
						resolve({'name':gadgetModuleName});
						
					} else if (window.indexedDB){
						//Init Browser based Indexed DB
						var _URLS = URLS;
					
			    		//Opening the DB
			    	    var _offlineDBRequest = indexedDB.open(gadgetModuleName, 
			    	    									   _offlineDataService.serviceWorkerConfig.version());
			    	    
			    	    //Handling onupgradeneeded
			            //Will be called if the database is new or the version is modified
			    	    _offlineDBRequest.onupgradeneeded = function(e) {
			                var _db = e.target.result;
			                
			                //Deleting All DB Stores
			                if(_db.objectStoreNames.length > 0 && _db.objectStoreNames.forEach(function(pStoreName){
			                	_db.deleteObjectStore(pStoreName);
			                }));
			                
			                Object.values(_URLS).forEach(function(url) {
						    	 if (url.caching && url.method === "GET") {
						    		 var _offlineStoreName = _offlineDataService.generateOfflineStoreName(gadgetModuleName, 
											     url.caching.name);
						                
						    		//Creating a new DB store with a specified key property
						    		_db.createObjectStore(_offlineStoreName);
						    	 }
			                })
			            };
			     
			            //If opening DB succeeds
			            _offlineDBRequest.onsuccess = function(e) {
			            	var _dbInstance = e.target.result;
			            	resolve(_dbInstance);
			            };
			     
			            //If DB couldn't be opened for some reason
			            _offlineDBRequest.onerror = function(e){
			                reject("Couldn't open Offline DB Store : " + gadgetModuleName);
			            };
						
					} else {
						reject("Offline Data Store is not supported by the user agent");
					}
					
				}
			}catch(exception){                           
	            reject(exception);      
			}
			
		});
		
		return oPromise;
	},
	
	/*
	 Get the data from the offline store
	 DB 	          - Instance of the offline db ex:scope.offlineDB
	 offlineStoreName - see "generateOfflineStoreName"
	 key              - Key to store and retrieve the value
	 return           - promise : on error "null", on success "response" against the requested "key"
	*/
	get:function(DB, offlineStoreName, key) {
		_offlineDataService = this;
		
		var oPromise = new Promise(function(resolve, reject){
			
			if (_offlineDataService.serviceWorkerConfig.isRenderingInMBC()){
				//Fetch from Mobile Native Store
				var successCallBack = function(response) {
					
					if (response) {
						if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
							console.log("Get : Native Offline Store Name : "
									+offlineStoreName + ", Key : "+key +" , Success");
						}
						resolve(response);
					} else {
						if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
							console.log("Get : Native Offline Store Name : "
									+offlineStoreName + ", Key : "+key +" , Empty Response");
						}
						reject(null);
					}
				};
				
				var errorCallBack = function(error) {
					if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
						console.error("Get : Native Offline Store Name : "
								+offlineStoreName + ", Key : "+key +" , Error");
					}
					reject(null);
				};
				
				_offlineDataService.nativeOfflineDataService
			       .getDataFromNativeApp(offlineStoreName,
						    		     key,
						    		     successCallBack,
						    		     errorCallBack);
			} else {
				//Fetch from Browser Indexed DB
				var _txn = DB.transaction([offlineStoreName], "readwrite");
			    var _store = _txn.objectStore(offlineStoreName);
			    
			    var _request = _store.get(key);
			    
			    _request.onsuccess = function(e) {
			    	if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
						console.log("Get : Offline Store Name : "
								+offlineStoreName + ", Key : "+key +" , Success");
					}
			    	
			    	if (_request.result) {
		            	resolve(_request.result);
			    	} else {
			    		reject(null);
			    	}
			    	
	            };
	            
	            _request.onerror = function(e) {    
	            	if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
						console.error("Get : Offline Store Name : "
								+offlineStoreName + ", Key : "+key +" , Error");
					}
		            console.error(e); 
		            reject(null);
		        };
			}
		});
		
		return oPromise;
	},
	
	/*
     Update the data in the offline store
     DB 	          - Instance of the offline db ex:scope.offlineDB
     offlineStoreName - see "generateOfflineStoreName"
     key              - Key retrieve the value
     payload          - the (JSON) value that should be stored
     updateKeyPath    - a JPath expression that points to the path in the JSON object where the "updatedValue" should be put
     isDirty	      - true, if the gadget was not able to store the value in the backend; false otherwise
     return           - promise : on error "error message", on success empty reposne
	*/
	put:function(DB, offlineStoreName, key, payload, updateKeyPath, isDirty) {
		_offlineDataService = this;
		
		var oPromise = new Promise(function(resolve, reject){
			if (_offlineDataService.serviceWorkerConfig.isRenderingInMBC()){
				//Update in Mobile Native Store
				var callBack_OnSuccess = function (mobileNativeResponse) {
					if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
						console.log("Put :Native Offline Store Name : "
								+offlineStoreName + ", Key : "+key +" , Success");
			    	}
					resolve();
				};

				var callBack_OnError = function (mobileNativeError) {
					console.error(e);                               
		            reject("Put :Couldn't update the cache : " + payload);    
				};
				
				_offlineDataService.nativeOfflineDataService
					       .updateDataInNativeApp(offlineStoreName,
								    		     key, updateKeyPath,isDirty,
								    		     payload,
								    		     callBack_OnSuccess,
								    		     callBack_OnError);

			} else {
				//Update in Browser Indexed DB
				var _txn = DB.transaction([offlineStoreName], "readwrite");
			    var _store = _txn.objectStore(offlineStoreName);
				
			    var _request = _store.put(payload, key); 
			    
			    _request.onsuccess = function(e) {
			    	if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
			    		console.log("Put :Offline Store Name : "
								+offlineStoreName + ", Key : "+key +" , Success");
			    	}
		            resolve();                                    
		        };                                                
		                                                           
		        _request.onerror = function(e) {                   
		            console.log(e);                               
		            reject("Put :Couldn't update the cache : " + payload);           
		        }; 
		        
			}
		});
		
		return oPromise;
	},
	
	/*
     Store the 'value' using the passed key	  
     DB 	      - Instance of the offline db ex:scope.offlineDB
     offlineStoreName - see "generateOfflineStoreName"
     key              - Key to store the value
     payload          - the (JSON) value that should be stored
     return           - promise : on error "error message", on success empty response
	*/
	post:function(DB, offlineStoreName, key, payload) {
		_offlineDataService = this;
		
		var oPromise = new Promise(function(resolve, reject){
			if (_offlineDataService.serviceWorkerConfig.isRenderingInMBC()){
				//Insert into Mobile Native Store
				var callBack_OnSuccess = function (mobileNativeResponse) {
					if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
						console.log("Post :Native Offline Store Name : "
								+offlineStoreName + ", Key : "+key +" , Success");
			    	}
					resolve(); 
				};

				var callBack_OnError = function (mobileNativeError) {
					console.error(e);                               
		            reject("Post :Couldn't cache the Object : " + payload);    
				};
				
				_offlineDataService.nativeOfflineDataService
					       .storeDataInNativeApp(offlineStoreName,
								    		     key,
								    		     payload,
								    		     callBack_OnSuccess,
								    		     callBack_OnError);

			} else {
				//Insert into Browser Indexed DB
				var _txn = DB.transaction([offlineStoreName], "readwrite");
			    var _store = _txn.objectStore(offlineStoreName);
				
			    var _request = _store.put(payload, key); 
			    
			    _request.onsuccess = function(e) {
			    	if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
			    		console.log("Post :Offline Store Name : "
								+offlineStoreName + ", Key : "+key +" , Success");
			    	}
		            resolve();                                    
		        };                                                
		                                                           
		        _request.onerror = function(e) {                   
		            console.log(e);                               
		            reject("Post :Couldn't cache the Object : " + payload);           
		        }; 
		        
			}
		});
		
		return oPromise;
	},
	
	/*
     Delete the 'value' using the passed key	  
     DB 	      - Instance of the offline db ex:scope.offlineDB
     offlineStoreName - see "generateOfflineStoreName"
     key              - Key to delete
     return           - promise : on error "error message", on success empty response
	*/
	delete:function(DB, offlineStoreName, key) {
		
	},
	
	validateURLS:function(URLS) {
		Object.values(URLS).forEach(function(url) {
			//If caching configured
			if (url.caching) {
				//Key and Value is mandatory for "Caching" configuration.
				if (url.caching.key && url.caching.name) {
					
				}
				else {
					throw "Missing Key or Name for URL Definition: " + url.url;  
				}
			}
		});
		
		return true;
	},
	
	/*
	  To form the offline store name
	  dbName - Name of the offline DB which is same as "GadgetModule Name" and this can be access via scope.offlineDB.name
	  cacheName - Name of the cache defined in the URL
	  return offlineStoreName
	*/
	generateOfflineStoreName:function(gadgetModuleName, cacheName) {
		_offlineDataService = this;
		
		//Reserved offline task data store for MBC 
		if (_offlineDataService.serviceWorkerConfig.isRenderingInMBC() && 
				cacheName === "MBC_OFFLINE_TASK_DATA") {
			return cacheName;
		}
		
		if (gadgetModuleName && cacheName) {
			return gadgetModuleName +"#"+ cacheName;
		} else {
			throw "Invalid Ofline Store Name";
		}
	},
	
	processRead:function(DB, offlineStoreName, URL, reqParams, reqPayLoad) {
        _offlineDataService = this;
		
		var oPromise = new Promise(function(resolve, reject){
			var _key = _offlineDataService.calculateRequestKey(URL.caching.key, 
					   reqParams, reqPayLoad);
			
			if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
				console.log("Process Read : Offline Store Name : "
						+offlineStoreName + ", Key : "+_key);
			}
			
			_offlineDataService.get(DB, offlineStoreName, _key)
			.then(function(response){
				if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
					console.log("Process Read : Success Call Back Recieved : " 
							    + response);
				}
				var _response = _offlineDataService.processCacheImplicitObj(null, response);
				
				/*
				 * In case of MBC with offline store "MBC_OFFLINE_TASK_DATA" 
				 * the data is pre-fetched using saved search and it will not contain "caching" configuration
				 * So, updating the same.
				 */
				if (_offlineDataService.serviceWorkerConfig.isRenderingInMBC() && 
						offlineStoreName === "MBC_OFFLINE_TASK_DATA") {
					_offlineDataService.put(DB, offlineStoreName, _key, URL.caching, 
			                "caching", "false");
				}
				
				resolve(_response);
			})
			.catch(function(error){
				console.error("Process Read : Error Call Back Recieved : " 
					    + error);
				reject(error);
			});
		});
		
		return oPromise;
	},
	
	processInsert:function(DB, offlineStoreName, URL, parameters,data, response) {
		_offlineDataService = this;
		var oPromise = new Promise(function(resolve, reject){ 
			if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
				console.log("Process Insert : Offline Store Name : "+offlineStoreName);
			}
			
			if (URL.caching.isArray) {
				//Get the first available array from the response and process the each elements in it.
		    	Object.values(response).forEach(function(respObj) {
		    		if (jQuery.isArray(respObj)) {
		    			if (respObj.length > 0) {
		    				respObj.forEach(function(iRespObj) {
		    					var _key = _offlineDataService.calculateResponseKey(URL.caching.key, iRespObj);
		    					var _response = _offlineDataService.processCacheImplicitObj(URL.caching, iRespObj, false);
		    					
		    					_offlineDataService.post(DB, offlineStoreName, _key, _response)
		    					.then(function(){
		    						if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
		    				    		console.log("Cached the reponse against the Key : " + _key);
		    				    	}
		    					})
		    					.catch(function(mobileNativeError){
		    						console.log(e);                               
		    			            reject("Couldn't process the response : " + _response); 
		    					});
		    				});
		    				
		    				resolve();
		    			}
		    		}
		    	});
			} else {
				var _key = _offlineDataService.calculateRequestKey(URL.caching.key, parameters,data);
				var _response = _offlineDataService.processCacheImplicitObj(URL.caching, response);
				
				_offlineDataService.post(DB, offlineStoreName, _key, _response)
				.then(function(){
					if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
			    		console.log("Cached the reponse against the Key : " + _key);
			    	}
					resolve();  
				})
				.catch(function(error){
					console.error("Couldn't process the response : " + _response);
					console.error(error);                               
		            reject("Couldn't process the response : " + _response); 
				});
			}
	                                                       
	    });                                                   
	    return oPromise;  
	},
	
	processUpdate:function(DB, offlineStoreName, URL, parameters,data, isFailure) {
		_offlineDataService = this;
		var oPromise = new Promise(function(resolve, reject){ 
			if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()) {
				console.log("Process Update : Offline Store Name : "+offlineStoreName);
			}
			
			var _key = _offlineDataService.calculateRequestKey(URL.caching.key, parameters,data);
			
			//To extract the payload to update
			if (URL.caching.key.updateReadKeyPath) {
				var _payload =  _offlineDataService.evalJSON(URL.caching.key.updateReadKeyPath, data);
			} else {
				var _payload = data;
			}
			
			if (_offlineDataService.serviceWorkerConfig.isRenderingInMBC()){
				//Update in Mobile Native Store
				_offlineDataService.put(DB, offlineStoreName, _key, _payload, 
						                URL.caching.key.updateWriteKeyPath, isFailure)
				.then(function(response){
					if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
						console.log("Updated the cache against the Native Offline Store Name : "+ offlineStoreName + 
				    				"Key : " + _key + 
				    				" : Update Key : " + URL.caching.key.updateWriteKeyPath);
					}
					
					resolve(response); 
				})
				.catch(function(error){
					console.error(error);
					if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
						console.error("Updated the cache against the Native Offline Store Name : "+ offlineStoreName + 
				    				"Key : " + _key + 
				    				" : Update Key : " + URL.caching.key.updateWriteKeyPath);
					}
				    reject("Couldn't update the cache key: " + offlineStoreName);    
				});
			} else {
				//Update in Browser Indexed DB
				_offlineDataService.get(DB, offlineStoreName, _key)
				.then(function(response){
					//To build the payload to update
					if (URL.caching.key.updateWriteKeyPath) {
						_payload = _offlineDataService.updateJSONByPath(response, URL.caching.key.updateWriteKeyPath, _payload);
					}
					
					//To update the "isDirty" flag and "Last Accessed DateTime"
					_payload = _offlineDataService.processCacheImplicitObj(response['caching'], 
												  _payload, isFailure);
					
					_offlineDataService.put(DB, offlineStoreName, _key, _payload)
					.then(function(response){
						if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
				    		console.log("Updated the cache against the Offline Store Name : "+ offlineStoreName + 
					    				"Key : " + _key + 
					    				" : Update Key : " + URL.caching.key.updateWriteKeyPath);
				    	}
						resolve(response); 
					})
					.catch(function(error){
						console.error("Couldn't update the cache key: " + offlineStoreName);
						console.error(error);
						if (_offlineDataService.serviceWorkerConfig.isDebugEnabled()){
				    		console.error("Updated the cache against the Offline Store Name : "+ offlineStoreName + 
					    				"Key : " + _key + 
					    				" : Update Key : " + URL.caching.key.updateWriteKeyPath);
				    	}
			            reject("Couldn't update the cache key: " + offlineStoreName);    
					});
				})
				.catch(function(error){
					console.error("Couldn't update the cache key: " + offlineStoreName); 
					console.error(error);
		            //reject("Couldn't update the cache key: " + offlineStoreName);    
				});
			}
			
		});
		
		return oPromise; 
	},
	
	/* To calculate the key based on the configuration in "Caching"*/
    calculateRequestKey:function(keyObj, reqParams, requestPayLoad) {
    	var _returnKey;
		if (!keyObj.value) {
			var _offlineDataService = this;
			Object.keys(keyObj).forEach(function(key) {
				switch (key) {
			    case 'requestKeyPath':
			    	var reqKeyPath = keyObj[key];
			    	if (reqKeyPath) {
			    		_returnKey = _offlineDataService.evalJSONKeyPath(reqKeyPath, requestPayLoad);
			    		return;
			    	}
			    	break;
			    case 'requestKeyParamName':
			    	var reqKeyParamName = keyObj[key];
			    	if (reqKeyParamName && reqParams.length > 0) {
			    		 reqParams.forEach(function(oParameter){
		                	if (oParameter.name === reqKeyParamName) {
		                		_returnKey = oParameter.value;
		                		return;
		                	}
		                });
			    	}
			           
				}//switch 
			});//for each
			
		} else {
			_returnKey = keyObj.value;
		}
		return _returnKey;
	},
	
	calculateResponseKey:function(keyObj, response) {
		if (!keyObj.value) {
			var _offlineDataService = this;
			var keyPath = keyObj.responseKeyPath;
			
			return _offlineDataService.evalJSONKeyPath(keyPath, response);
			
		} else {
			return keyObj.value
		}
	},
	
	evalJSONKeyPath:function(keyPath, data) {
	
		var oEvalResponse = evalJSON(keyPath, data);
		
		if (jQuery.type(oEvalResponse) === 'string'){
			return oEvalResponse;
		} else {
			console.error("Invalid key data type - key path : " + keyPath + ", Data : " + Data);
			throw 'Invalid key data type';
		}
		
	},
	evalJSON: function(keyPath, data) {
		try {
			// Replace all "[" to "." and "]" to "" so you get to
			var _keyPath = keyPath.replace(/\[/g, '.');
			_keyPath = _keyPath.replace(/]/g, ''); 
			
			var _paths = _keyPath.split('.');
			
			var _root = data;
			
			_paths.forEach(function(path) {
				_root = _root[path];
			});
			
			return _root;
		}catch(exception){                           
			console.error("JSON Key path eval failed - key path : " + keyPath + ", Data : " + Data);   
			throw exception;
		}
	},
	processCacheImplicitObj:function(cacheObj, response, isDirty) {
		try {
			if (jQuery.type(response) === 'string') {
				response = JSON.parse(response);
			}
			
			if(cacheObj) {
				//Add the "Implicit 'caching' key"
				var _cacheObj = cacheObj;
				var dCurrentDateTime = new Date;
				_cacheObj['lastAccessDateTime'] = dCurrentDateTime.getTime();
				_cacheObj['isDirty'] = isDirty;
				_cacheObj['error'] = '';
				
				response['caching'] = _cacheObj;
				
				return response;
			} else {
				//Remove the "Implicit 'caching' key"
				if (response['caching']) {
					delete response['caching'];
				}
				return response;
			}
		}catch(exception){                           
			console.error("processCacheImplicitObj failed - Response : " + response);   
			throw exception;
		}
	},
	updateJSONByPath: function(sourceJSON, updateKeyPath, updateKeyValue) {
		try {
			// Replace all "[" to "." and "]" to "" so you get to
			var _updateKeyPath = updateKeyPath.replace(/\[/g, '.');
			_updateKeyPath = _updateKeyPath.replace(/]/g, ''); 
			
			var _paths = _updateKeyPath.split('.');
			
			while (_paths.length > 1 && (sourceJSON = sourceJSON[_paths.shift()]));
			sourceJSON[_paths.shift()] = updateKeyValue;
			
			return sourceJSON;
		}catch(exception){                           
			console.error("JSON Key path eval failed - key path : " + keyPath + ", Data : " + Data);   
			throw exception;
		}
	}
});

/**
 * OfflineData Service
 * */
(function (){
	var OfflineDataServiceProvider = Classes.extend({
		instance: new OfflineDataService(),
		$get: ['ServiceWorkerConfigProvider', 'NativeOfflineDataSyncProvider',function (oServiceWorkerConfig, oNativeOfflineDataService){
			if (oNativeOfflineDataService.isRenderingInMBC()) {
				oServiceWorkerConfig.setRenderingInMBC();
				this.instance.nativeOfflineDataService = oNativeOfflineDataService;
			}
			
			this.instance.serviceWorkerConfig = oServiceWorkerConfig;
	        return this.instance;
	    }]
	});
    
	window.wm_bc_offlineDataServiceProvider = OfflineDataServiceProvider;
	
	angular.module('BC.OfflineDataService',[])
		.provider('OfflineDataServiceProvider',OfflineDataServiceProvider);
}());