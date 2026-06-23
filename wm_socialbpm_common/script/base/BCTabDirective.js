// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('BC.tabdirective', []).directive('bctab', function() {
    return {
        restrict: 'E,A,C',
        link: function(scope, element, attr) {

            element.find(".list-group").unbind("click").on("click", "a", function(e) {
                var index = jQuery(this).index();
                if (element.find("div.bctabs-tab-content.modify").index() == 3) {
                    scope.partialsLoaderService.launchConfirmDialog("Do you want to discard changes?",
                        function() {
                            scope.discardSelectedTheme();
                            element.find("div.bctabs-tab-content.modify").removeClass("modify");
                            changeTab(index, this);
                        },
                        function() {

                        });
                } else {
                    changeTab(index, this);
                }

            });

            var changeTab = function(index, _this) {
                jQuery(_this).siblings('a.active').removeClass("active");
                jQuery(_this).addClass("active");

                element.find("div.bctabs-tab-content").removeClass("active");
                element.find("div.bctabs-tab-content").eq(index).addClass("active");
            }
        }
    }
});