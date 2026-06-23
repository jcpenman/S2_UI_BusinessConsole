// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('BC.detailsLazyLoader', []).directive('detailsLazyLoader', function($compile, $rootScope) {

	var taskDetailsCustomizationTemplate = '<bc-gadget widget-model="dashboardConfig" show-title="true" editable="true" collapsible="true" maximizable="true" structure="12/9-3" adf-widget-filter="widgetFilter"></bc-gadget>';
	var processDetailsCustomizationTemplate = '<bc-gadget widget-model="dashboardConfig" show-title="true" editable="true" collapsible="true" maximizable="true" structure="12/3-6-3" adf-widget-filter="widgetFilter"></bc-gadget>';
	var taskDetailsPage = '<bc-gadget widget-model="dashboardConfig" editable="false" show-title="false" collapsible="true" maximizable="true" structure="12/9-3" adf-widget-filter="widgetFilter"></bc-gadget>';
	var processDetailsPage = '<bc-gadget widget-model="dashboardConfig" editable="false" show-title="false" collapsible="true" maximizable="true" structure="12/3-6-3" adf-widget-filter="widgetFilter"></bc-gadget>';
	
	var getTemplate = function(contentType) {
		var template = '';

		switch (contentType) {
		case 'taskDetailsTemplate':
			template = taskDetailsCustomizationTemplate;
			break;
		case 'processDetailsTemplate':
			template = processDetailsCustomizationTemplate;
			break;
		case 'taskDetailsPage':
			template = taskDetailsPage;
			break;
		case 'processDetailsPage':
			template = processDetailsPage;
			break;	
		}

		return template;
	};

	var linker = function($scope, element, attrs) {
		var childScope;
		$rootScope.$watch('detailsLazyContent', function(value){
			
			if(value&&value!=""){
				var content= value;
				childScope = $scope.$new();
				if(attrs["allow"]==content){
					element.html(getTemplate(content));
					$compile(element.contents())(childScope);
					var timeOutFn;
			        if(childScope){
						var myLazyListener = childScope.$watch(function() {
				            clearTimeout(timeOutFn);
				            timeOutFn = setTimeout(function () {
				                console.log('initialised');
				                myLazyListener();
				                $rootScope.$broadcast('detailsLazyContentInitialised', attrs.allow);
				            }, 50);
				        });
			        }
				}
			}else if(value==""){
				clearTimeout(timeOutFn);
				childScope.$destroy();
			}
		}); 
		
		

	};

	return {
		restrict : "E, A, C",
		replace : true,
		link : linker,
	};
});
