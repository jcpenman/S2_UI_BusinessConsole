// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var BaseController = Classes.extend({

	$scope : null,
	eventBus:null,
	restClient:null,

	/**
	 * Initialize Controller
	 * 
	 * @param $scope:current controller scope
	 * @param EventBus: Global Event Bus
	 */
	init : function($scope,EventBus,RestClient,config) {
		this.$scope = $scope;
		if(EventBus){
			this.eventBus=EventBus;
			$scope.eventBus = EventBus;
		}
		if(RestClient){
			this.restClient=RestClient;
			$scope.restClient = RestClient;
		}
		if(config){
			$scope.config = config;
		}
		
		//init offline Data store
		if (config && config.params && config.params.offline && config.params.offline.toLowerCase() == 'true') {
			var $injector = angular.injector();
			offlineDataService = $injector.instantiate(wm_bc_offlineDataServiceProvider);
			this.$scope.offlineDB = new Object();
			_baseController = this;
			offlineDataService.instance.initOfflineStore(this.$scope.$parent.model.type, this.URLS)
			.then(function(dbInstance){
				_baseController.$scope.offlineDB = dbInstance;
				_baseController.defineScope();
			}).catch(function(error){
				console.error("Init Offline Store Failed: " + _baseController.$scope.$parent.model.type, error);
			});
			
        }
        else {
        	this.defineScope();
        }
		this.defineListeners();
	},

	/**
	 * Initialize listeners needs to be overrided by the subclass. Need to invoke _super() to activate
	 */
	defineListeners : function() {
		if(typeof this.eventBus._listeners[NotificationConstants.SUCCESS]=="undefined"){
			this.eventBus.addEventListener(NotificationConstants.SUCCESS,this._handleMessageEvents.bind(this));
		}
		if(typeof this.eventBus._listeners[NotificationConstants.ERROR]=="undefined"){
			this.eventBus.addEventListener(NotificationConstants.ERROR,this._handleMessageEvents.bind(this));
		}
		if(typeof this.eventBus._listeners[NotificationConstants.VALIDATION_SUCCESS]=="undefined"){
			this.eventBus.addEventListener(NotificationConstants.VALIDATION_SUCCESS,this._handleMessageEvents.bind(this));
		}
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},

	/**
	 * Use this function to define all scope objects. Give a way to instantaly
	 * view whats available publicly on the scope.
	 */
	defineScope : function() {
		// OVERRIDE
	},

	/**
	 * Triggered when controller is about to be destroyed, clear all remaining
	 * values.
	 */
	destroy : function(event) {
		// OVERRIDE
	},
	
	/**
     * Triggered when a message  event
     * is triggered by EventBus.
     * @param {string} reference of the original event type
     */ 
	_handleMessageEvents:function(eventType,payload,context){
		
		if(typeof(notificationInterval)=="undefined") {
    		notificationInterval=4000;
    	}
		
		switch(eventType){
			case NotificationConstants.SUCCESS:
				jQuery(".notify-queue").removeClass("hide");
				if(payload.constructor == String){
					jQuery.notify(payload.replace(/</g, '&lt;').replace(/>/g,'&gt'),{type:'success',autoclose: notificationInterval,source:context});
				} else {
					jQuery.notify(payload,{type:'success',autoclose: notificationInterval,source:context});
				}
				
				break;
			case NotificationConstants.ERROR:
				jQuery(".notify-queue").removeClass("hide");
				
				var message ="";
				
				if(payload){
					if(payload.constructor == String){
						message = payload;
					}else if(payload.constructor == Object && payload.message){
						message = payload.message;
						try{
							throw new Error();
						}catch(exception){
							console.log(exception);
							payload.stackTrace = exception;
						}
					}
				}
				if(payload.constructor == String){
					jQuery.notify(payload.replace(/</g, '&lt;').replace(/>/g,'&gt'),{type:'error', details:message,autoclose: notificationInterval,source:context});
				} else {
					jQuery.notify(payload,{type:'error', details:message,autoclose: notificationInterval,source:context});
				}
				break;	
			case NotificationConstants.VALIDATION_SUCCESS:
				if(context){
					jQuery(".notify-queue").find('[notify-source='+context+']').remove();
				}
			break;
		}
		
	},
	
	disableLoader: function (){
		jQuery(".loader-img").hide();
	}
	
	
});

BaseController.$inject = [ '$scope','EventBus' ];
