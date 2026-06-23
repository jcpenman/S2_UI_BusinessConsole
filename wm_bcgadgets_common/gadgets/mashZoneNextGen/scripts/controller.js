
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
 * mashZoneNextGen Gadget
 */

var mashZoneNextGen_DFB907D4_55BD_1035_80B8_1_Controller = BaseController.extend({
	/**
	 * Constructor function to handle the initialization of the controller.
	 */
	init: function($scope, restClient, eventBus, log, config, sce, UtilService, SharedService, WindowService, LocalizationService) {
		try {
			/* 
			 * Initialize the BaseController with the $scope, eventBus and restClient object
			 */
			this._super($scope, eventBus, restClient, config);
			this.$scope.sce = sce;
			this.$scope.utilService = UtilService;
			this.$scope.sharedService = SharedService;
			this.$scope.windowService = WindowService;
			this.$scope.localizationService = LocalizationService;
			this.$scope.updateConfiguration(this.$scope.config);
			this.$scope.instance = "mashZoneNextGen_DFB907D4_55BD_1035_80B8_1_Controller";
			this.$scope.logger = log.getInstance(this.$scope.instance, this.$scope.sharedService.getLogLevel());
			
			this.$scope.mashzoneURL = "";
			this.$scope.SAMLToken = "";
			if(this.$scope.config.params.dashboardURL){
				var mzDefaultComponent = this.$scope.getDefaultComponent();
				var mzComponentUrl = !this.$scope.utilService.isEmpty(mzDefaultComponent)
						?this.$scope.getMZComponentUrl(mzDefaultComponent["component"],
								mzDefaultComponent["name"], mzDefaultComponent["default-value"]):"";
				this.$scope.loadGadget(this.$scope.config.params.dashboardURL, mzComponentUrl);
			}
			
			var _this = this;
			this.$scope.$on("localizeResourcesUpdated", function(event,object){
    			_this.$scope.config.geti18n = function() { return LocalizationService.dictionary; };
    		});
    		
    		if(LocalizationService.dictionary){
    			_this.$scope.config.geti18n = function() { return LocalizationService.dictionary; };
    		}
    		
		} catch (exception) {
			console.error("Gadget Exception in init block of mashZoneNextGen_DFB907D4_55BD_1035_80B8_1_Controller: " + exception);
		}

	},

	defineListeners: function() {
		this._super();
		this.$scope.runtimeID = this.$scope.generateUUID();
		this.eventBus.addHTML5EventListener(HTML5_EVENT_TYPE.MESSAGE,this._handleHTML5Events.bind(this),false,this.$scope.runtimeID);
		this.eventBus.addEventListener(EventConstants.MZNG_UPDATE_EVENT,this._handleEvents.bind(this));
	},

	destroy: function(event) {
		this.eventBus.removeEventListener(EventConstants.MZNG_UPDATE_EVENT,this._handleEvents.bind(this));
		this.eventBus.removeHTML5EventListener(HTML5_EVENT_TYPE.MESSAGE,this._handleHTML5Events.bind(this),this.$scope.runtimeID);
	},

	_handleEvents: function(eventType, payload, context) {
		var _this = this;
		switch(eventType){
	        case EventConstants.MZNG_UPDATE_EVENT:
	        	_this.$scope.logger.info("Gadget event received on gadget:\t"+_this.$scope.config.params.gadgetTitle);
               //update the gadget
	           var remoteRumtimeID = context;	
	           if(remoteRumtimeID != _this.$scope.runtimeID){
	        	   var receivedData = payload[0];
	        	   var componentURL = "";
		           if(receivedData.outboundData.length>0){
		        	   for(var i = 0; i < receivedData.outboundData.length; i++){
		        		   var cordName = receivedData.outboundData[i].name;
				           var cordValue = receivedData.outboundData[i].value;
				           var component = _this.$scope.getMZGadgetComponent(cordName);
			        	   if(_this.$scope.utilService.isEmpty(component)){
			        		   continue;
			        	   }
				           var mzComponentUrl = _this.$scope.getMZComponentUrl(component,cordName,cordValue);
				           if(!_this.$scope.utilService.isEmpty(mzComponentUrl)){
				        	   if(_this.$scope.utilService.isEmpty(componentURL)){
					        	   componentURL = mzComponentUrl; 
				        	   } else {
				        		   var hashIndex = mzComponentUrl.indexOf('#');
				        		   if(hashIndex>=0){
				        			   mzComponentUrl = mzComponentUrl.substr(hashIndex+1,mzComponentUrl.length);
				        		   }
				        		   componentURL += "&" + mzComponentUrl;
			        		   }
				           }
				           
		        	   }
			           _this.$scope.loadGadget(_this.$scope.config.params.dashboardURL, componentURL);  
		           }
	           }
               break;      
        }
	},
	
	_handleHTML5Events: function(event) {
		var _this = this;
		_this.$scope.logger.info("HTML5 event fired from gadget:\t"+_this.$scope.config.params.gadgetTitle);
		_this.$scope.eventBus.fireEvent(EventConstants.MZNG_UPDATE_EVENT,_this.$scope.getMappedEventNames(event.data.outboundWidgets),this.$scope.runtimeID);
		
	},

	defineScope: function() {
		try {
			var _this = this;

			/**
			 * Update Configuration for mashzone gadget
			 * @param config
			 */
			this.$scope.updateConfiguration = function(config){
				config.params.getNumber = _this.$scope.windowService.parseInt;	//storing function reference to be used in angular context
				config.params.removeCoordNameMappings = function(configParams,index){
					configParams.coordNameMappings.splice(index,1);
				};
				if(_this.$scope.utilService.isEmpty(config.params.coordNameMappings)){
					config.params.coordNameMappings = new Array();
				}
				config.params.enableSSO = _this.$scope.utilService.isTrue(config.params.enableSSO)?true:false;
			};
			/**
			 * Loads the mashzone gadget
			 * @param baseUrl
			 * @param guid
			 * @param paramUrl - optional
			 */
			this.$scope.messageReceiver1 = function (event) {
				if(event.origin == "http://localhost:8585"){
					if(event.data.eventType == "TYPE1"){
						$scope.receivedMessage1 = angular.copy(event.data.message);
					}
				}else{
					return;
				}
			};
			
			/**
			 * Loads the mashzone gadget
			 * @baseUrl
			 * @param guid
			 * @param component url
			 */
			this.$scope.loadGadget = function(dashboardURL, mzComponentUrl){
				if(_this.$scope.config.params.enableSSO && _this.$scope.utilService.isEmpty(_this.$scope.SAMLToken)){
					_this.restClient.url(REST_URLS.SAML_TOKEN.url)
					 .remote(false)
					 .cors(false)
			         .scope(_this.$scope)
					 .gadgetConfig(_this.$scope.config)
					 .success(function(response){
						 _this.$scope.SAMLToken =  response;
						 _this.$scope.setMashzoneURL(dashboardURL, mzComponentUrl,_this.$scope.SAMLToken);
					 }).error(function(response,$scope,status, headers, config){
						 _this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response,"source":_this.$scope.instance});
					 }).invoke();
				} else {
					_this.$scope.setMashzoneURL(dashboardURL, mzComponentUrl,_this.$scope.SAMLToken);
				}
			};
			
			/**
			 * Sets the mashzone URL 
			 * @param dashboardURL
			 * @param mzComponentURL
			 * @param SAMLToken - SSO SAML Token
			 */
			this.$scope.setMashzoneURL = function(dashboardURL, mzComponentUrl,SAMLToken){
				var src = _this.$scope.utilService.isEmpty(SAMLToken) ? dashboardURL + "&appheader=false"
							: dashboardURL + '&SAMLToken=' + encodeURIComponent(SAMLToken) + "&appheader=false";
				_this.$scope.$evalAsync(function(){
					_this.$scope.mashzoneURL = !_this.$scope.utilService.isEmpty(mzComponentUrl)?src + mzComponentUrl:src;
				});
			}
			
			/**
			 * Making iframe src trustable
			 * @param src
			 */
			this.$scope.trustMashzoneURL = function(mzUrl){
				 return _this.$scope.sce.trustAsResourceUrl(mzUrl);
			};
			
			/**
			 * Forms the mashzone component url
			 * @param component
			 * @param name
			 * @param value
			 */
			this.$scope.getMZComponentUrl = function(component, name, value){
				var compName = _this.$scope.getCoordName(name);
				if(!_this.$scope.utilService.isEmpty(component) &&  
						!_this.$scope.utilService.isEmpty(compName) && !_this.$scope.utilService.isEmpty(value)){
					return '#'+component+"."+compName+"="+value;;
				}
				return "";
			};
			
			/**
			 * Get default component
			 */
			this.$scope.getDefaultComponent = function(){
				if(!_this.$scope.utilService.isEmpty(_this.$scope.config.params.coordNameMappings) && _this.$scope.config.params.coordNameMappings.length>0){
					for(var i=0;i<_this.$scope.config.params.coordNameMappings.length;i++){
						if(!_this.$scope.utilService.isEmpty(_this.$scope.config.params.coordNameMappings[i]["default-value"])){
							return _this.$scope.config.params.coordNameMappings[i];
						}
					}
				}
				return "";
			};
			
			/**
			 * Returns the gadget component
			 * @param mappingId - mapping id of the gadget
			 */
			this.$scope.getMZGadgetComponent = function(mappingId){
				if(!_this.$scope.utilService.isEmpty(_this.$scope.config.params.coordNameMappings) && _this.$scope.config.params.coordNameMappings.length>0){
					for(var i=0;i<_this.$scope.config.params.coordNameMappings.length;i++){
						if(mappingId == _this.$scope.config.params.coordNameMappings[i]["name"]){
							if(!_this.$scope.utilService.isEmpty(_this.$scope.config.params.coordNameMappings[i]["component"])){
								return _this.$scope.config.params.coordNameMappings[i]["component"];
							}
						}
					}
				}
				return "";
			};
			
			/**
			 * Generate unique identifier for gadget
			 */
			this.$scope.generateUUID = function() { // rfc4122 version 4 compliant
				// Move to util js and remove other references
				var d = new Date().getTime();
				var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,
						function(c) {
							var r = (d + Math.random() * 16) % 16 | 0;
							d = Math.floor(d / 16);
							return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
						});
				return uuid;
			};
			
			/**
			 * Get component mapping
			 * @param componentName
			 */
			this.$scope.getCoordName = function(componentName){
				if(!_this.$scope.utilService.isEmpty(_this.$scope.config.params.coordNameMappings)){
					var componentMatchIndex = _this.$scope.getComponentMapIndex("name",componentName);
					if(componentMatchIndex>=0){
						return _this.$scope.config.params.coordNameMappings[componentMatchIndex].value;
					}
				}
				return componentName;
			};
			
			/**
			 * Get mashzone mapped events
			 * @param mzWidgetData = mashzone widget data
			 */
			this.$scope.getMappedEventNames = function(mzWidgetData){
				if(!_this.$scope.utilService.isEmpty(mzWidgetData) && mzWidgetData.length>0){
					for(var i=0;i<mzWidgetData.length;i++){
						var mzData = mzWidgetData[i]["outboundData"];
						for(var j=0;j<mzData.length;j++){
							var mzCoordName = mzData[j]["name"];
							var compMatchIndex = _this.$scope.getComponentMapIndex("value", mzCoordName);
							if(_this.$scope.utilService.getType(_this.$scope.config.params.coordNameMappings)==_this.$scope.utilService.DATATYPE_CONSTANTS.ARRAY &&
									_this.$scope.config.params.coordNameMappings.length>0 && compMatchIndex>=0){
								mzWidgetData[i]["outboundData"][j]["name"] = _this.$scope.config.params.coordNameMappings[compMatchIndex]["name"];
								if(!_this.$scope.utilService.isEmpty(_this.$scope.config.params.coordNameMappings[compMatchIndex]["component"])){
									mzWidgetData[i]["extId"] = _this.$scope.config.params.coordNameMappings[compMatchIndex]["component"];
								}
							}
						}
					}
				}
				return mzWidgetData;
			};
			
			/**
			 * Get component match index
			 * @param key
			 */
			this.$scope.getComponentMapIndex = function(key, value){
				for(var i=0;i<_this.$scope.config.params.coordNameMappings.length;i++){
					if(_this.$scope.config.params.coordNameMappings[i] && _this.$scope.config.params.coordNameMappings[i][key]){
						if(value == _this.$scope.config.params.coordNameMappings[i][key]){
							return i;
						}
					}
				}
				return -1;
			};
			   
		} catch (exception) {
			console.error("Gadget Exception in defineScope block of mashZoneNextGen_DFB907D4_55BD_1035_80B8_1_Controller: " + exception);
		}
	},

	/**
	 * Object to define the REST URLs to connect to
	 */
	//@auto-generate-urls-start
	URLS: {
		REST_URL_GET: {
			url: 'http://localhost:8585/rest',
			method: 'GET'
		}
	},
	//@auto-generate-urls-end
});

/*
 * Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
 */
mashZoneNextGen_DFB907D4_55BD_1035_80B8_1_Controller.$inject = ['$scope', 'RestServiceProvider', 'EventBus', '$log', 'config', '$sce', 'UtilService', 'SharedService', '$window', 'LocalizationService'];