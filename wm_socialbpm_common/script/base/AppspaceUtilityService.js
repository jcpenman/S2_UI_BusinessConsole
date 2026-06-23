// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var AppspaceUtilityService = Classes.extend({
	
	self : this,
	
	modalObject : {
		'showHeader':true,
		'headerTitle':'',
		'backdrop':'static',
		'showFooter':false,
		'okBtnText':'Ok',
		'cancelBtnText':'Cancel',
		'removeBodyPaddings':false,
		'showHeaderIcons':true,
		'showRefreshIcon':false,
		'showCloseIcon':true,
		'refreshEvent':'',
		'refreshPayload':'',
		'showSideBar':false,
		'isExpanded':false,
	},
	
	reset : function(){
		this.modalObject = {
				'showHeader':true,
				'headerTitle':'',
				'backdrop':'static',
				'showFooter':false,
				'okBtnText':'Ok',
				'cancelBtnText':'Cancel',
				'removeBodyPaddings':false,
				'showHeaderIcons':true,
				'showRefreshIcon':false,
				'showCloseIcon':true,
				'refreshEvent':'',
				'refreshPayload':'',
				'showSideBar':false,
				'isExpanded':false,
			};
	},
	
	appspaceAlias : function(appspaceAlias){
		this.modalObject["appspaceAlias"]=appspaceAlias;
		return this;
	},
	
	gadgetId : function(gadgetId){
		this.modalObject["gadgetId"]=gadgetId;
		return this;
	},
	
	scope : function(scope){
		this.modalObject["$scope"]=scope;
		return this;
	},
	
	params : function(params){
		this.modalObject["params"]=params;
		return this;
	},
	
	windowClass : function(windowClass){
		this.modalObject["windowClass"]=windowClass;
		return this;
	},
	
	windowRootClass : function(windowRootClass){
		this.modalObject["windowRootClass"]=windowRootClass;
		return this;
	},
	
	okCallback : function(okCallback){
		this.modalObject["okCallback"]=okCallback;
		return this;
	},
	
	cancelCallback : function(cancelCallback){
		this.modalObject["cancelCallback"]=cancelCallback;
		return this;
	},
	
	/**
	 * Show / Hide Sidebars
	 */
	showSideBars : function(showSideBarCondition){
		this.modalObject["showSideBar"] = showSideBarCondition;
		return this;
	},
	
	showRefreshIcons : function(showRefreshIconCondition){
		this.modalObject["showRefreshIcon"]=showRefreshIconCondition;
		return this;
	},
	
	showCloseIcon : function(showCloseIconCondition){
		this.modalObject["showCloseIcon"]=showCloseIconCondition;
		return this;
	},
	
	/**
	 * Show modal header
	 * @param showHeaderCondition
	 * @param headerTitle		- optional
	 * @param showHeaderIcons	- optional
	 * @param showRefreshIcon	- optional
	 */
	showHeader : function(showHeaderCondition, headerTitle, showHeaderIcons, showRefreshIcon){
		this.modalObject["showHeader"]=showHeaderCondition;
		if(headerTitle){
			this.modalObject["headerTitle"]=headerTitle;
		}
		if(typeof showHeaderIcons !== 'undefined'){
			this.modalObject["showHeaderIcons"]=showHeaderIcons;
		}
		if(typeof showRefreshIcon !== 'undefined'){
			this.modalObject["showRefreshIcon"]=showRefreshIcon;
		}
		return this;
	},
	
	/**
	 * Show modal footer
	 * @param condition
	 * @param okBtnText		 - optional
	 * @param cancelBtnText	 - optional
	 * @param okCallback     - optional
	 * @param cancelCallback - optional
	 */
	showFooter : function(condition, okBtnText, cancelBtnText, okCallback, cancelCallback){
		this.modalObject["showFooter"]=condition;
		if(okBtnText){
			this.modalObject["okBtnText"]=okBtnText;
		}
		if(cancelbtnText){
			this.modalObject["cancelBtnText"]=cancelBtnText;
		}
		if(okCallback){
			this.modalObject["okCallback"]=okCallback;
		}
		if(cancelCallback){
			this.modalObject["cancelCallback"]=cancelCallback;
		}
		return this;
	},
	
	removeBodyPaddings : function(condition){
		this.modalObject["removeBodyPaddings"]=condition;
		return this;
	},
	
	headerTitle : function(headerTitle){
		this.modalObject["headerTitle"]=headerTitle;
		return this;
	},
	
	backdrop  : function(backdrop ){
		this.modalObject["backdrop"]=backdrop ;
		return this;
	},
	
	backdropClass   : function(backdropClass){
		this.modalObject["backdropClass"]=backdropClass;
		return this;
	},
	
	bindToComponent   : function(component){
		this.modalObject["component"]=component;
		return this;
	},
	
	keyboard    : function(keyboard ){
		this.modalObject["keyboard"]=keyboard ;
		return this;
	},
	
	/**
	 * Internal use only
	 */
	refreshModal : function(){
		this.eventBus.fireEvent(this.refreshEvent, this.refreshPayload);
	},
	
	setRefreshEvent : function(event, eventPayload){
		this.refreshEvent = event;
		this.refreshPayload = eventPayload;
		return this;
	},
	
	newGadgetModal : function(){
		if(this.modalInstance){//close the existing modal, if in opened state
			this.modalInstance.close();
		}
		this.reset();
		return this;
	},
	
	newAppspaceModal : function(){ // Clone method for appspace
		return this.newGadgetModal();
	},
	
	launchAppspace : function (enableLazyLoading) {
		var _this = this;
		
		var childScope = _this.modalObject.$scope.$new();
		
		var windowClass = _this.modalObject.windowClass?_this.modalObject.windowClass:'';
		var windowRootClass = _this.modalObject.windowRootClass?_this.modalObject.windowRootClass:'';
		
		
		//Associate props with modal scope
		 childScope.showHeader = _this.modalObject.showHeader;
		 childScope.headerTitle = _this.modalObject.headerTitle;
		 childScope.gadgetId = _this.modalObject.gadgetId;
		 childScope.showFooter = _this.modalObject.showFooter;
		 childScope.okBtnText = _this.modalObject.okBtnText;
		 childScope.cancelBtnText = _this.modalObject.cancelBtnText;
		 childScope.removeBodyPaddings = _this.modalObject.removeBodyPaddings;
		 childScope.showHeaderIcons = _this.modalObject.showHeaderIcons;
		 childScope.showRefreshIcon = _this.modalObject.showRefreshIcon;
		 childScope.showCloseIcon = _this.modalObject.showCloseIcon;
		 childScope.refreshEvent = _this.modalObject.refreshEvent;
		 childScope.refreshPayload = _this.modalObject.refreshPayload;
		 childScope.showSideBar = _this.modalObject.showSideBar;
		 childScope.isExpaned = _this.modalObject.isExpanded;
		 //TODO need to lazy load
		_this.restClient.url(REST_URLS.GET_DASHBOARD_BY_ALIAS.url+'/'+_this.modalObject.appspaceAlias)
		 .remote(false)
         .scope(_this.modalObject.$scope)
		 .method("GET")
		 .success(function(response){
			 
			 if(typeof enableLazyLoading == 'undefined'){
				 successFunc(childScope, _this, response);
			 }else if(enableLazyLoading == false){
				 _this.gadgetLazyLoader.load().then(function(){
					 successFunc(childScope, _this, response);
				 });
			 }
		 
		 }).error(function(response,$scope,status, headers, config){
		    console.log("Error Creating Task Type");	 
		 }).invoke();
		
		
		childScope.cancel = function(){
			_this.modalInstance.close();
			childScope.$destroy();
			if(_this.modalObject.cancelCallback){
				_this.modalObject.cancelCallback();
			}
		}
		
		childScope.ok = function(){
			_this.modalInstance.close();
			childScope.$destroy();
			if(_this.modalObject.okCallback){
				_this.modalObject.okCallback();
			}
		}
		
		childScope.togglePanel = function(adfId){
			jQuery("[adf-id='" + adfId + "']").toggle();
		};
		
		childScope.toggleAppspaceModal = function(){
			childScope.isExpaned = !childScope.isExpaned;
			if(childScope.isExpaned){
				jQuery(".appspace-modal").removeClass("modal-dialog-width-80").addClass("modal-dialog-width-full");
			}else{
				jQuery(".appspace-modal").addClass("modal-dialog-width-80").removeClass("modal-dialog-width-full");
			} 
		};
		
		childScope.refreshAppspace = function(){
			_this.refreshModal();
		};
		
		var successFunc = function(childScope, _this, response){
			
			
			childScope.appspaceMetadata = JSON.parse(response.dashboardList.dashboardInfo);
			 if(_this.modalObject.params){
				 childScope.params = _this.modalObject.params;
			 }
			 
			 if(_this.modalObject.showSideBar && childScope.appspaceMetadata && childScope.appspaceMetadata.rows){
				 var previewImageList = [];
				 var rows  = childScope.appspaceMetadata.rows;
					for(var i=0;i<rows.length;i++){
						var cols = rows[i].columns;
						for(var j =0;j<cols.length;j++){
							var widgets = cols[j].widgets;
							for(var k=0;k<widgets.length;k++){
								previewImageList.push({previewImageUrl:widgets[k].previewImage,imageTitle : widgets[k].title,gadgetId:widgets[k].wid});
							}
						}
					}
					childScope.appspaceMetadata.previewImageList = previewImageList;
			 }
		
					
				
			//Associate props with modal scope
			 childScope.showHeader = _this.modalObject.showHeader;
			 childScope.headerTitle = _this.modalObject.headerTitle;
			 
			 	 
			 var modalInstance = _this.$uibModal.open({
			      ariaLabelledBy: 'modal-title',
			      ariaDescribedBy: 'modal-body',
			      templateUrl: '/socialBPMCommon/templates/launch-appspace-modal.xhtml',
			      controllerAs: 'appspaceCtrl',
			      scope:childScope, 
			      size: 'dialog-width-80 appspace-modal',
			      windowClass:windowClass,
			      windowRootClass:windowRootClass	,
			      backdrop: _this.modalObject.backdrop
			 });
			 _this.modalInstance = modalInstance;
			
			
		}
	},
	
	/**
	 * Launches only one gadget at a time
	 */
	launchGadget : function () {
		var _this = this;
		
		var childScope = _this.modalObject.$scope.$new();
		
		var windowClass = _this.modalObject.windowClass?_this.modalObject.windowClass:'';
		var windowRootClass = _this.modalObject.windowRootClass?_this.modalObject.windowRootClass:'';
		
		//childScope.appspaceMetadata = JSON.parse(response.dashboardList.dashboardInfo);
		 if(_this.modalObject.params){
			 childScope.params = _this.modalObject.params;
		 }
		 
		//Associate props with modal scope
		 childScope.showHeader = _this.modalObject.showHeader;
		 childScope.headerTitle = _this.modalObject.headerTitle;
		 childScope.gadgetId = _this.modalObject.gadgetId;
		 childScope.showFooter = _this.modalObject.showFooter;
		 childScope.okBtnText = _this.modalObject.okBtnText;
		 childScope.cancelBtnText = _this.modalObject.cancelBtnText;
		 childScope.removeBodyPaddings = _this.modalObject.removeBodyPaddings;
		 childScope.showHeaderIcons = _this.modalObject.showHeaderIcons;
		 childScope.showRefreshIcon = _this.modalObject.showRefreshIcon;
		 childScope.refreshEvent = _this.modalObject.refreshEvent;
		 childScope.refreshPayload = _this.modalObject.refreshPayload;
		 
		 	 
		 var modalInstance = _this.$uibModal.open({
		      ariaLabelledBy: 'modal-title',
		      ariaDescribedBy: 'modal-body',
		      templateUrl: '/socialBPMCommon/templates/launch-gadget-modal.xhtml',
		      controllerAs: 'appspaceCtrl',
		      scope:childScope, 
		      size: 'lg',
		      windowClass:windowClass,
		      windowTopClass:windowRootClass	,
		      backdrop: _this.modalObject.backdrop,
		      openedClass : BC_GADGET_MODALS.ROOT
		 });
		 _this.modalInstance = modalInstance;
		
		
		childScope.cancel = function(){
			_this.modalInstance.close();
			childScope.$destroy();
			if(_this.modalObject.cancelCallback){
				_this.modalObject.cancelCallback();
			}
		}
		
		childScope.ok = function(){
			_this.modalInstance.close();
			childScope.$destroy();
			if(_this.modalObject.okCallback){
				_this.modalObject.okCallback();
			}
		}
		
		/**
		 * Adding event listener for closing the modal
		 */
		_this.eventBus.addEventListener(EventConstants.CLOSE_GADGET_MODAL, function(){
			childScope.cancel();
		});
		
		childScope.$on('$destroy', function(){
			_this.reset();
			_this.eventBus.removeEventListener(EventConstants.CLOSE_GADGET_MODAL);
		});
	},
	
	/**
	 * Launch gadgets directly
	 * @param gadgetId
	 * @param gadgetParams
	 * @param options
	 */
	launchGadgetWithParams : function(gadgetId,gadgetParams,options){
		//to-do
	}
});


/**
 * Util Service Provider
 * 
 */

(function() {

	var AppspaceUtilityServiceProvider = Classes.extend({

		instance : new AppspaceUtilityService(),
		
		/**
    	 * Initialize and configure AppspaceUtilityService
    	 * @return AppspaceUtilityService
     	*/ 
		$get : ['RestServiceProvider','EventBus','$uibModal','UtilService','GadgetLazyLoader',function(restClient,eventBus,$uibModal,utilService,GadgetLazyLoader) {
			this.instance.restClient = restClient;
			this.instance.eventBus = eventBus;
			this.instance.$uibModal=$uibModal;
			this.instance.utilService=utilService;
			this.instance.gadgetLazyLoader = GadgetLazyLoader;
			return this.instance;
		 }]
	});

	angular.module('BC.AppspaceUtilityService', []).provider('AppspaceUtilityService',
			AppspaceUtilityServiceProvider);
}());
